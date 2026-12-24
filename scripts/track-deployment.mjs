#!/usr/bin/env node
// Affiche un déploiement de Dokploy sur GitHub, réussi seulement une fois la version lue sur le site
// (/version.json, écrit par vite.config.ts).
//
//   node scripts/track-deployment.mjs staging
//       Attend le dernier commit de main qui touche au front.
//   node scripts/track-deployment.mjs production <version> <commit>
//       Attend exactement ce commit, celui de la version publiée.
//
// Lancé par les workflows, avec GITHUB_TOKEN (deployments: write) et l'historique git complet.
// Aucune dépendance.

import { execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const SITES = {
  staging: "https://beta.starbreakers.net",
  production: "https://starbreakers.net",
};

// Les Watch Paths du front de staging dans Dokploy (voir le README) : à modifier ensemble.
// Sans package.json, que chaque PR de version modifie.
const FRONT_PATHS = [
  "src",
  "public",
  "index.html",
  "yarn.lock",
  ".yarnrc.yml",
  "vite.config.ts",
  ":(glob)tsconfig*.json",
  "env.d.ts",
  "Dockerfile.prod",
  "nginx.conf",
  "docker-compose.front.yml",
];

const TIMEOUT = 10 * 60 * 1000;
const POLL_INTERVAL = 15 * 1000;
const COMMIT_PATTERN = /^[0-9a-f]{40}$/;
const UNFINISHED_STATES = ["queued", "pending", "in_progress"];

const {
  GITHUB_API_URL = "https://api.github.com",
  GITHUB_REPOSITORY,
  GITHUB_RUN_ID,
  GITHUB_SERVER_URL = "https://github.com",
  GITHUB_TOKEN,
} = process.env;

async function github(path, body) {
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/${path}`, {
    headers: { accept: "application/vnd.github+json", authorization: `Bearer ${GITHUB_TOKEN}` },
    ...(body && { method: "POST", body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    throw new Error(`GitHub, ${path} : ${response.status} ${await response.text()}`);
  }
  return response.json();
}

function setState(deployment, state, description) {
  return github(`deployments/${deployment.id}/statuses`, {
    state,
    description,
    environment_url: SITES[deployment.environment],
    log_url: `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`,
    auto_inactive: false,
  });
}

async function listDeployments(environment) {
  const deployments = await github(`deployments?environment=${environment}&per_page=10`);
  return Promise.all(
    deployments.map(async deployment => {
      const [status] = await github(`deployments/${deployment.id}/statuses?per_page=1`);
      return { ...deployment, state: status?.state ?? "pending" };
    })
  );
}

// GitHub ne le fait pas seul en production, ni pour un suivi annulé par un push plus récent
async function deactivate(deployments, states) {
  for (const deployment of deployments.filter(({ state }) => states.includes(state))) {
    await setState(deployment, "inactive", "Remplacé par un déploiement plus récent");
  }
}

function createDeployment(environment, ref) {
  return github("deployments", {
    ref,
    environment,
    description: "Déploiement par Dokploy",
    production_environment: environment === "production",
    // Sans ces deux réglages, GitHub fusionne main dans la référence et attend les vérifications
    auto_merge: false,
    required_contexts: [],
  });
}

function lastFrontCommit() {
  const args = ["log", "-1", "--first-parent", "--format=%H", "--", ...FRONT_PATHS];
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

/** Échoue si le site ne répond pas, ou renvoie index.html à la place du fichier. */
async function readSite(url) {
  const response = await fetch(`${url}/version.json`, { signal: AbortSignal.timeout(10_000) });
  const { version, commit } = await response.json();
  if (!COMMIT_PATTERN.test(commit)) {
    throw new Error("version.json sans commit");
  }
  return { version, commit };
}

// En staging, Dokploy clone le dernier commit de main : le site peut être en avance sur le commit attendu
async function isExpected(online, commit, environment) {
  if (online === commit) {
    return true;
  }
  if (environment === "production") {
    return false;
  }
  const { status } = await github(`compare/${commit}...${online}`);
  return status === "ahead";
}

async function waitForCommit(environment, commit) {
  const deadline = Date.now() + TIMEOUT;
  let lastMessage;
  while (Date.now() < deadline) {
    let message;
    try {
      const site = await readSite(SITES[environment]);
      if (await isExpected(site.commit, commit, environment)) {
        return site;
      }
      message = `En ligne : version ${site.version}, commit ${site.commit}`;
    } catch (error) {
      message = `Pas de version lisible : ${error.message}`;
    }
    if (message !== lastMessage) {
      console.log(message);
      lastMessage = message;
    }
    await sleep(POLL_INTERVAL);
  }
  return undefined;
}

const [environment, version, releasedCommit] = process.argv.slice(2);
if (!SITES[environment] || (environment === "production" && !COMMIT_PATTERN.test(releasedCommit))) {
  throw new Error("Paramètres attendus : staging, ou production <version> <commit>");
}

const commit = releasedCommit ?? lastFrontCommit();
const deployments = await listDeployments(environment);
const current = deployments.find(({ sha, state }) => sha === commit && state !== "inactive");

if (current?.state === "success") {
  console.log(`${commit} est déjà en ligne : rien à suivre.`);
} else {
  const others = deployments.filter(({ id }) => id !== current?.id);
  await deactivate(others, UNFINISHED_STATES);
  const deployment = current ?? (await createDeployment(environment, version ?? commit));
  await setState(deployment, "in_progress", "Attente de la version sur le site");
  console.log(`Attendu sur ${SITES[environment]} : ${commit}`);

  const site = await waitForCommit(environment, commit);
  if (site) {
    await setState(
      deployment,
      "success",
      `Version ${site.version}, commit ${site.commit.slice(0, 7)}`
    );
    await deactivate(others, ["success"]);
  } else {
    await setState(deployment, "failure", "Version absente du site après 10 minutes");
    console.error("Le site ne sert pas cette version : voir le déploiement dans Dokploy.");
    process.exitCode = 1;
  }
}
