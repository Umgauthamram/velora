const FILLER_PREFIX =
  /^(please\s+)?(create|generate|make|render|design|draw|show|give me)\s+(one|a|an|the)?\s*(editorial\s+|clean\s+|studio\s+|cinematic\s+)?(photo|photograph|image|picture|video|clip|illustration|render)?\s*(of\s+)?/i;

export function deriveConversationTitle(prompt: string): string {
  const cleaned = prompt
    .replace(FILLER_PREFIX, "")
    .replace(/[.!?]+$/g, "")
    .trim();

  const source = cleaned || prompt.trim();
  const words = source.split(/\s+/).slice(0, 6);
  const title = words.join(" ");

  if (!title) return "Studio Creation";
  const capitalized = title.charAt(0).toUpperCase() + title.slice(1);
  return capitalized.length > 48
    ? `${capitalized.slice(0, 45).trimEnd()}...`
    : capitalized;
}
