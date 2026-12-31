import type { Component } from "vue";

export type MotionEasing =
  | "back"
  | "draw"
  | "glide"
  | "in"
  | "inOut"
  | "linear"
  | "out"
  | "ring"
  | "sine"
  | "sineIn"
  | "sineOut"
  | "swing";

export type MotionPoint = [x: number, y: number];

/** Instant en secondes, valeur, et courbe suivie pour y arriver, linéaire par défaut */
export type MotionKey<T = number> = [time: number, value: T, easing?: MotionEasing];

export interface MotionTracks {
  move?: MotionKey<MotionPoint>[];
  /** En degrés, dans le sens des aiguilles d'une montre */
  rotate?: MotionKey[];
  /** Un nombre, ou un étirement [largeur, hauteur] */
  scale?: MotionKey<number | MotionPoint>[];
  opacity?: MotionKey[];
}

export interface RingMotion {
  /** Angle des étoiles : à -180 l'anneau reste à tracer, à 0 il est complet, à 180 il est effacé */
  chase?: MotionKey[];
  ring?: MotionTracks;
  firstSpark?: MotionTracks;
  secondSpark?: MotionTracks;
}

export interface LogoMotion extends RingMotion {
  star?: MotionTracks;
  rays?: MotionTracks;
}

export type SceneColor = "accent" | "primary" | "deep" | "white" | "game" | "camera";

/** L'étoile que suit une ligne de l'anneau : 1 en haut à droite, 2 en bas à gauche */
export type RingSide = 1 | 2;

export type SceneMask =
  | {
      shape: "cutout";
      around: "star" | "spark";
      at?: MotionPoint;
      tracks?: MotionTracks;
      /** S'ajoute à `tracks.rotate` : un anneau qui se trace peut aussi tourner */
      ringRotate?: MotionKey[];
    }
  | { shape: "half"; side: RingSide }
  | { shape: "circle"; size: number; tracks?: MotionTracks }
  | {
      shape: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      tracks?: MotionTracks;
    };

interface SceneItem {
  at?: MotionPoint;
  opacity?: number;
  tracks?: MotionTracks;
}

export interface SceneGroup extends SceneItem {
  shape: "group";
  children: SceneNode[];
  scale?: number;
  mask?: SceneMask;
}

export interface SceneStar extends SceneItem {
  shape: "star";
  size: number;
  turn?: number;
  color?: SceneColor;
}

export interface SceneRing extends SceneItem {
  shape: "ring";
}

export interface SceneTrail extends SceneItem {
  shape: "trail";
  side: RingSide;
}

export interface SceneCircle extends SceneItem {
  shape: "circle";
  size: number;
  color: SceneColor;
}

export interface SceneRect extends SceneItem {
  shape: "rect";
  width: number;
  height: number;
  radius?: number;
  color: SceneColor;
}

export interface SceneText extends SceneItem {
  shape: "text";
  text: string;
  size: number;
  anchor?: "start" | "middle";
  color: SceneColor;
}

export interface SceneIcon extends SceneItem {
  shape: "icon";
  icon: Component;
  size: number;
  color?: SceneColor;
}

export type SceneNode =
  | SceneGroup
  | SceneStar
  | SceneRing
  | SceneTrail
  | SceneCircle
  | SceneRect
  | SceneText
  | SceneIcon;

export interface LogoAnimation {
  scene: SceneNode;
  /** En secondes, comme toutes les durées */
  duration: number;
  /** Pause avant le départ, sur la première image */
  lead?: number;
  /** Pause à la fin, avant de rejouer */
  hold?: number;
  once?: boolean;
  /** Instant montré à qui a demandé moins d'animations */
  poster?: number;
  viewBox?: string;
}
