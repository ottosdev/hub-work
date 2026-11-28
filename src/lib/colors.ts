export const PRESETS = ["slate", "sage", "ochre", "plum", "teal", "stone"] as const;
export type Preset = (typeof PRESETS)[number];
export const PRESET_LABEL: Record<Preset, string> = { slate: "Ardósia", sage: "Sálvia", ochre: "Ocre", plum: "Ameixa", teal: "Verde-azulado", stone: "Pedra" };
export const isHex = (s: string) => /^#[0-9a-fA-F]{6}$/.test(s);
export const isPreset = (s: string): s is Preset => (PRESETS as readonly string[]).includes(s);
/** Resolve um valor salvo (preset ou hex) para um valor CSS. */
export function cssColor(c: string): string {
  if (isPreset(c)) return `var(--proj-${c})`;
  if (isHex(c)) return c;
  return "var(--proj-stone)";
}
