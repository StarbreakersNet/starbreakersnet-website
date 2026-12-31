import type { MotionEasing } from "@/types/LogoMotion";

export const MOTION_EASINGS: Record<MotionEasing, string> = {
  back: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  draw: "cubic-bezier(0.3, 0.2, 0.3, 1)",
  glide: "cubic-bezier(0.4, 0, 0.2, 1)",
  in: "cubic-bezier(0.5, 0, 0.9, 0.5)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  linear: "linear",
  out: "cubic-bezier(0.1, 0.6, 0.3, 1)",
  ring: "cubic-bezier(0.2, 0.8, 0.2, 1)",
  sine: "cubic-bezier(0.37, 0, 0.63, 1)",
  sineIn: "cubic-bezier(0.36, 0, 0.64, 0)",
  sineOut: "cubic-bezier(0.36, 1, 0.64, 1)",
  swing: "cubic-bezier(0.45, 0.05, 0.55, 0.95)",
};
