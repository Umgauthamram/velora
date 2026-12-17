export interface SkillPreset {
  id: string;
  name: string;
  summary: string;
  templatePrompt: string;
  guidance: string;
  mediaType: "image" | "video";
}

export const SKILL_PRESETS: readonly SkillPreset[] = [
  {
    id: "product-photography",
    name: "Product Photography",
    summary:
      "Clean tabletop studio framing with crisp surface reflections and luxury lighting.",
    templatePrompt:
      "Create one photo of a matte black perfume bottle on pale travertine stone in soft morning light.",
    guidance:
      "Use clean commercial tabletop composition, controlled directional softbox lighting, crisp material textures, and restrained natural reflections.",
    mediaType: "image",
  },
  {
    id: "cinematic-director",
    name: "Cinematic Director",
    summary:
      "Anamorphic depth, dramatic volumetric light, and filmic color grading.",
    templatePrompt:
      "Create one cinematic editorial frame of a matte ceramic pour-over kettle in warm golden-hour rim light.",
    guidance:
      "Compose with filmic 35mm depth of field, motivated directional key and rim lighting, subtle atmospheric contrast, and natural color grading.",
    mediaType: "image",
  },
  {
    id: "portrait-studio",
    name: "Portrait Studio",
    summary:
      "Flattering key-to-fill lighting, natural skin tones, and shallow studio depth.",
    templatePrompt:
      "Create one editorial studio portrait with soft diffused key light, natural skin texture, and a neutral backdrop.",
    guidance:
      "Prioritize natural skin texture, soft wraparound key lighting with gentle catchlights, clean subject separation, and authentic proportions.",
    mediaType: "image",
  },
  {
    id: "commercial-creator",
    name: "Commercial Creator",
    summary:
      "High-clarity campaign visuals tailored for modern brand and social storytelling.",
    templatePrompt:
      "Create one bright lifestyle campaign photo of a frosted glass serum bottle on warm oak with tactile props.",
    guidance:
      "Frame with crisp brand-ready clarity, balanced negative space, authentic tactile props, and inviting natural daylight.",
    mediaType: "image",
  },
  {
    id: "background-editor",
    name: "Background Editor",
    summary:
      "Replace or refine the environment while keeping the primary subject consistent.",
    templatePrompt:
      "Keep the main subject unchanged and replace only the background with warm beige marble and soft morning shadows.",
    guidance:
      "Preserve the foreground subject's shape, color, label, and proportions while seamlessly matching perspective, contact shadows, and ambient reflections to the new environment.",
    mediaType: "image",
  },
  {
    id: "image-to-motion",
    name: "Image to Motion",
    summary:
      "Subtle slow-push camera motion and natural movement from an approved still frame.",
    templatePrompt:
      "Animate with a slow, steady camera push-in and gentle light shimmer across the surface.",
    guidance:
      "Generate smooth, physically coherent motion with a subtle camera push-in, stable subject geometry, and gentle environmental light movement.",
    mediaType: "video",
  },
] as const;

const LEGACY_SKILL_ALIASES: Record<string, string> = {
  "product-photo": "product-photography",
  "product photo": "product-photography",
  "warm-lighting": "cinematic-director",
  "warm lighting": "cinematic-director",
  "clean-background": "background-editor",
  "clean background": "background-editor",
  editorial: "commercial-creator",
  "motion-study": "image-to-motion",
  "motion study": "image-to-motion",
};

export function findSkillPreset(idOrName: string): SkillPreset | undefined {
  const target = idOrName.trim().toLowerCase();
  const resolvedId = LEGACY_SKILL_ALIASES[target] ?? target;
  return SKILL_PRESETS.find(
    (s) => s.id === resolvedId || s.name.toLowerCase() === resolvedId
  );
}

export function applySkillGuidance(
  prompt: string,
  skillIdOrName?: string
): string {
  const trimmed = prompt.trim();
  if (!skillIdOrName) return trimmed;
  const preset = findSkillPreset(skillIdOrName);
  if (!preset) return trimmed;
  return `${trimmed}\n\n[Creative Direction — ${preset.name}]: ${preset.guidance}`;
}
