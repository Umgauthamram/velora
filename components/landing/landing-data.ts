export interface LandingCapability {
  id: string;
  number: string;
  title: string;
  description: string;
  detail: string;
}

export const LANDING_CAPABILITIES: readonly LandingCapability[] = [
  {
    id: "generate-images",
    number: "01",
    title: "Generate images",
    description:
      "Describe a scene, a product or a character. Turn your words into detailed visual concepts.",
    detail: "Product photography with controlled studio lighting and reflective surfaces.",
  },
  {
    id: "edit-with-words",
    number: "02",
    title: "Edit with words",
    description:
      "Change backgrounds, adjust lighting and refine details while keeping your original image available.",
    detail: "Interactive before-and-after comparison.",
  },
  {
    id: "bring-images-to-life",
    number: "03",
    title: "Bring images to life",
    description:
      "Transform a still image into a moving scene with camera direction and cinematic motion.",
    detail: "Budget-gated image-to-video generation when video allowance is approved.",
  },
  {
    id: "refine-every-version",
    number: "04",
    title: "Refine every version",
    description:
      "Explore alternatives, compare changes and return to previous results.",
    detail: "Linked edit lineage preserving every parent still.",
  },
  {
    id: "create-with-references",
    number: "05",
    title: "Create with references",
    description:
      "Upload a photograph or select an earlier generation to guide your next result.",
    detail: "Private JPEG, PNG, and WebP uploads up to 4 MB.",
  },
  {
    id: "keep-everything-together",
    number: "06",
    title: "Keep everything together",
    description:
      "Save your images, videos and conversations in organised creative projects.",
    detail: "Owner-scoped private project collections.",
  },
] as const;

export const JOURNEY_STEPS = [
  {
    number: "01",
    title: "Describe",
    summary: "Start with a prompt or upload a reference image.",
    previewTitle: "Studio Composer",
    previewText:
      "\"Create one photo of a matte black perfume bottle on pale stone in soft morning light.\"",
    status: "Draft ready",
  },
  {
    number: "02",
    title: "Generate",
    summary:
      "Velora reserves one ticket, submits to the server agent, and streams live progress.",
    previewTitle: "Live Agent Progress",
    previewText: "Preparing → Queued → Generating → Completed · 1 image ticket reserved",
    status: "Completed",
  },
  {
    number: "03",
    title: "Refine",
    summary:
      "Change the lighting, background, composition or style through conversation.",
    previewTitle: "Original vs. Refined",
    previewText: "\"Make the lighting warmer and keep the bottle label consistent.\"",
    status: "Compared",
  },
  {
    number: "04",
    title: "Animate",
    summary:
      "Give your image movement with simple camera and motion instructions when video budget is active.",
    previewTitle: "Motion Study",
    previewText: "Slow push-in across matte stone with subtle rim-light shimmer.",
    status: "Budget-gated",
  },
  {
    number: "05",
    title: "Save",
    summary:
      "Organise your favourite results into private projects and return whenever you need them.",
    previewTitle: "Private Project",
    previewText: "Perfume Campaign · 2 versions saved privately",
    status: "Saved",
  },
] as const;

export const LANDING_SKILLS = [
  {
    id: "product-photo",
    name: "Product Photography",
    description: "Professional composition and studio lighting",
    prompt:
      "Create one photo of a matte black perfume bottle on pale stone in soft morning light.",
    accent: "#00B0AB",
  },
  {
    id: "warm-lighting",
    name: "Cinematic Director",
    description: "Camera movement, mood and atmosphere",
    prompt:
      "Make the lighting warmer with soft golden-hour rim light and keep the subject consistent.",
    accent: "#5EDAD5",
  },
  {
    id: "editorial",
    name: "Portrait Studio",
    description: "Natural details and balanced lighting",
    prompt:
      "Create one natural-light editorial still life of an amber glass jar beside an olive branch on textured plaster.",
    accent: "#8AF0EC",
  },
  {
    id: "clean-background",
    name: "Commercial Creator",
    description: "Product-focused advertising visuals",
    prompt:
      "Create one clean studio photo of a frosted glass serum bottle on brushed travertine.",
    accent: "#CBFFFC",
  },
  {
    id: "clean-background",
    name: "Background Editor",
    description: "Controlled background replacement",
    prompt:
      "Replace the backdrop with pale architectural limestone while preserving natural contact shadows.",
    accent: "#115E6E",
  },
  {
    id: "motion-study",
    name: "Image to Motion",
    description: "Guided movement for still images",
    prompt:
      "Animate with a slow, steady camera push-in and gentle light shimmer across the surface.",
    accent: "#00827C",
  },
] as const;

export const GALLERY_EXAMPLES = [
  {
    id: "ex-1",
    category: "Campaign Studio · Landscape",
    title: "Luxury Editorial — Wide Banner",
    prompt:
      "Create one product photograph of a matte black perfume bottle on pale stone in soft window light.",
    mediaType: "Image + Campaign Studio",
    model: "fal-ai/flux/schnell + Campaign Studio",
    image: "/images/showcase/linkedin.jpg",
    aspect: "md:col-span-7 aspect-[16/10]",
    tone: "#003734",
    highlight: "#00B0AB",
  },
  {
    id: "ex-2",
    category: "Campaign Studio · Portrait",
    title: "Bold Typography — Launch Poster",
    prompt:
      "Transform a single saved product photo into an asymmetric 4:5 portrait launch layout with bold display type.",
    mediaType: "Image + Campaign Studio",
    model: "Bold Typography template",
    image: "/images/showcase/portrait-bold.jpg",
    aspect: "md:col-span-5 aspect-[4/5]",
    tone: "#011D1C",
    highlight: "#CBFFFC",
  },
  {
    id: "ex-3",
    category: "Campaign Studio · Square",
    title: "Depth Text — Subject Occlusion",
    prompt:
      "Place oversized editorial typography behind the bottle cap using a browser-local manual foreground mask.",
    mediaType: "Image + Campaign Studio",
    model: "Depth Text manual mask",
    image: "/images/showcase/square-editorial.jpg",
    aspect: "md:col-span-5 aspect-[4/4]",
    tone: "#002B28",
    highlight: "#F0EEE9",
  },
  {
    id: "ex-4",
    category: "Campaign Studio · Story",
    title: "Luxury Editorial — Vertical 9:16",
    prompt:
      "Reflow the same product shot and copy into an exact 1080×1920 vertical story with safe-area margins.",
    mediaType: "Image + Campaign Studio",
    model: "Luxury Editorial template",
    image: "/images/showcase/story-editorial.jpg",
    aspect: "md:col-span-7 aspect-[4/5] sm:aspect-[16/10]",
    tone: "#022F2C",
    highlight: "#00B0AB",
  },
] as const;

export const FAQ_ITEMS = [
  {
    q: "What is Velora?",
    a: "Velora is a conversational AI creative workspace for generating images and videos, refining results step by step, comparing versions, and organising work into private projects.",
  },
  {
    q: "Can I create images and videos?",
    a: "Yes. Image generation and image editing are built into Studio. Image-to-video animation is supported when a video budget is approved on the workspace account.",
  },
  {
    q: "Can I upload my own photographs?",
    a: "Yes. You can attach JPEG, PNG, or WebP images up to 4 MB. Files are validated by magic bytes on the server and stored privately with signed access URLs.",
  },
  {
    q: "Can I edit a previously generated image?",
    a: "Yes. Select Edit on any completed image to link it as the source asset, request targeted changes, and compare the original and refined versions side by side or with a split slider.",
  },
  {
    q: "What are creative skills?",
    a: "Creative skills are reusable prompt presets—such as Product Photography, Warm Lighting, and Clean Background—that pre-fill your Studio draft without spending tickets.",
  },
  {
    q: "How do generation allowances work?",
    a: "Each user has explicit image and video ticket balances. Velora reserves one ticket atomically when a job starts, prevents duplicate active jobs, and releases the reservation if a run fails.",
  },
  {
    q: "What happens if I lose my internet connection?",
    a: "Your conversation and active job stay saved in PostgreSQL. Refreshing or reopening the thread automatically reconnects to the live progress stream.",
  },
  {
    q: "Can I return to previous conversations?",
    a: "Yes. Your recent conversations appear in the Studio sidebar and load with full message and generation history.",
  },
  {
    q: "How are my projects stored?",
    a: "Projects and assets are stored privately under your verified user ID in Neon PostgreSQL and Upstash Blob. Other users cannot view or download your files.",
  },
  {
    q: "How do I get started?",
    a: "Sign in with Google or a 6-digit email verification code, then open Studio to pick a starter prompt or write your own.",
  },
] as const;
