/** Propose au visiteur d'enregistrer un fichier fabriqué dans la page */
export function saveFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");

  link.href = url;
  link.download = file.name;
  link.click();
  // Safari lit le fichier après le clic
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
