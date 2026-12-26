export type GlassThickness = "thin" | "medium" | "thick" | "dense";

/** Les verres au voile neutre, dont l'opacité suit ce qu'il y a derrière */
export type AdaptiveThickness = Extract<GlassThickness, "thin" | "medium">;
