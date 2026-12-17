export interface SkillPreset {
  id: string;
  name: string;
  summary: string;
  templatePrompt: string;
  mediaType: "image" | "video";
}

export const SKILL_PRESETS: readonly SkillPreset[] = [
  {
    id: "product-photo",
    name: "Product Photo",
    summary: "Clean tabletop studio framing with crisp surface reflections.",
    templatePrompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    mediaType: "image",
  },
  {
    id: "warm-lighting",
    name: "Warm Lighting",
    summary: "Golden-hour amber rim light while preserving label and geometry.",
    templatePrompt:
      "Make the lighting warmer with soft golden-hour rim light and keep the subject consistent.",
    mediaType: "image",
  },
  {
    id: "clean-background",
    name: "Clean Background",
    summary: "Minimalist neutral backdrop with soft grounded contact shadows.",
    templatePrompt:
      "Create one clean studio photo of a frosted glass serum bottle on brushed travertine.",
    mediaType: "image",
  },
  {
    id: "editorial",
    name: "Editorial",
    summary: "Natural-light composition with tactile props and shallow depth.",
    templatePrompt:
      "Create one natural-light editorial still life of an amber glass jar beside an olive branch on textured plaster.",
    mediaType: "image",
  },
  {
    id: "motion-study",
    name: "Motion Study",
    summary: "Subtle slow-push camera motion from an approved still frame.",
    templatePrompt:
      "Animate with a slow, steady camera push-in and gentle light shimmer across the surface.",
    mediaType: "video",
  },
] as const;

export function findSkillPreset(idOrName: string): SkillPreset | undefined {
  const target = idOrName.trim().toLowerCase();
  return SKILL_PRESETS.find(
    (s) => s.id === target || s.name.toLowerCase() === target
  );
}
