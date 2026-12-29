const KILOBYTE = 1024;
const MEGABYTE = KILOBYTE * 1024;

/** "840 Ko", "12,4 Mo" */
export function formatFileSize(size: number) {
  const [value, unit, digits] =
    size < MEGABYTE ? [size / KILOBYTE, "Ko", 0] : [size / MEGABYTE, "Mo", 1];

  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: digits })} ${unit}`;
}
