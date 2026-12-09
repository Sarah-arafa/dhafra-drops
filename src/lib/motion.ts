export const ease = { out: [0.22, 1, 0.36, 1], inOut: [0.65, 0, 0.35, 1] } as const;
export const spring = {
  snappy: { type: "spring", stiffness: 500, damping: 30 },
  soft: { type: "spring", stiffness: 170, damping: 26 },
} as const;
