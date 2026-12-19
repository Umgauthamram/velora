Our product journey becomes:

Imagine → Generate → Design → Recommend → Export

And we can achieve a meaningful version of this without spending another fal credit.
1. The Gemini feature you're talking about
I checked Google's recent Nano Banana 3 announcement, published on 8 December 2026.

It supports capabilities such as:
- Selecting individual objects inside an image.
- Separating a flattened image into editable layers.
- Moving products independently.
- Removing backgrounds.
- Reconstructing previously hidden backgrounds.
- Editing text inside generated images.
- Maintaining visual consistency across edits.
Google's official Nano Banana 3 announcement

We can take inspiration from this. However, extracting objects and reconstructing whatever was behind them requires considerably more processing than a normal image editor.

Also, Nano Banana 3 is outside the six models GoStudio authorized.

I would divide our implementation into two levels.
Capability	Implement now	Future
Editable text layers	Yes	
Editable brand logo	Yes	
Image positioning and scaling	Yes	
Independent design elements	Yes	
Multiple image layers	Yes	
Background colour customization	Yes	
Extract dominant image colours	Yes	
Platform-specific captions	Yes	
Campaign recommendations	Yes	
Multiple export formats	Yes	
Automatically isolate products		V2
Select individual objects inside a photograph		V2
Reconstruct hidden backgrounds		V2
Edit embedded text inside arbitrary images		V2
AI-powered image understanding		V2


This gives us a realistic, impressive feature before recording.
2. Final feature — Velora Campaign Studio
Turn one image into a campaign.
The user can enter through three places:
- Generated image → Create campaign
- Projects → Select image → Create campaign
- Campaign Studio → Upload image
No tickets are required.

No fal generation is required.

No external AI API is required.
A. Interactive design editor
The user can edit individual design components.
Component	Controls
Product image	Move, resize, zoom, rotate, crop
Brand name	Text, font, size, colour, alignment
Headline	Edit, move, resize, change font
Description	Edit, position, visibility
CTA button	Label, background, text colour
Logo	Upload transparent PNG, resize, position
Background	Solid colour, gradient, image
Overlay	Colour and opacity
Decorative shapes	Position, size, colour, opacity


Additional controls:
- Undo and redo.
- Duplicate layer.
- Delete layer.
- Lock layer.
- Hide layer.
- Bring forward and send backward.
- Reset design.
- Alignment guides.
- Canvas zoom.
- Keyboard shortcuts.
B. Campaign recommendations
This is where I particularly like your suggestion.

When creating a campaign, the user provides a little context.
Field	Example
Brand	NOIR
Product	Luxury perfume
Audience	Young professionals
Campaign goal	Product launch
Tone	Premium
Platform	Instagram


Velora recommends suitable messages.
Instagram Story
Headline
Make your presence unforgettable.

Supporting sentence
A signature fragrance for every occasion.

CTA
Discover NOIR

Recommendation
Use this design for a product launch story. Keep the product centred and leave space near the bottom for the platform's link sticker.

Instagram Post
Headline
A scent that speaks before you do.

Caption
Some impressions stay long after the moment has passed. Discover NOIR, a fragrance designed to become part of your identity.

Suggested hashtags

#NOIR #Fragrance #Perfume #SignatureScent

Recommendation
Use this as a product introduction post with a clean composition and a short caption.

Website banner
Headline
Your signature. Your scent.

Supporting sentence
Discover the NOIR collection.

CTA
Explore collection

Recommendation
Place this banner above the fold, with the product on the right and the headline on the left.

Each suggestion has actions:
- Apply to design
- Copy caption
- Another suggestion
We can implement this through a curated, context-aware recommendation library with local rules. It should use user-provided context, available generation prompts and selected formats. It should never pretend to understand image contents that it hasn't actually analysed.
C. Automatic brand palette
When the user uploads or selects an image, Velora extracts its dominant colours locally.

For the perfume bottle you generated, an illustrative palette could look like this:
Colour	Example	Suggested use
Carbon Black	#171717	Headline
Warm Ivory	#F0EEE9	Background
Stone	#B7AC99	Supporting elements
Soft Grey	#CBCAC6	Secondary text
Charcoal	#363532	CTA


A single Apply palette action updates the design.

This is a particularly good feature because it responds directly to the uploaded image without requiring another AI service.
D. Ready-to-publish formats
Format	Resolution
Instagram Square	1080 × 1080
Instagram Portrait	1080 × 1350
Instagram Story	1080 × 1920
Landscape	1920 × 1080
LinkedIn Post	1200 × 627


The layout should adapt intelligently when switching formats, preserving the product position and respecting text margins.
3. Proposed UI/UX
Keep our existing design language, colour system, typography and navigation.
┌────────────────────────────────────────────────────────────────────────────┐
│ Velora     ← Campaign Studio       Untitled campaign    Undo Redo  Export  │
├───────────────┬───────────────────────────────────────┬────────────────────┤
│               │                                       │                    │
│ Templates     │           Instagram Portrait          │ Design             │
│               │                                       │ Suggestions        │
│ Layers        │        ┌──────────────────────┐       │                    │
│               │        │                      │       │ Brand              │
│ Text          │        │       N O I R        │       │ NOIR               │
│               │        │                      │       │                    │
│ Images        │        │                      │       │ Headline           │
│               │        │    Product Image     │       │ Your signature.    │
│ Colours       │        │                      │       │ Your scent.        │
│               │        │                      │       │                    │
│               │        │   Your signature.    │       │ Typography         │
│               │        │   Your scent.        │       │ Colour             │
│               │        │                      │       │ Alignment          │
│               │        │   Discover NOIR      │       │                    │
│               │        └──────────────────────┘       │ Image palette      │
│               │                                       │ ■ ■ ■ ■ ■          │
│               │              −   70%   +              │                    │
├───────────────┴───────────────────────────────────────┴────────────────────┤
│  Square        Portrait        Story        Landscape        LinkedIn      │
└────────────────────────────────────────────────────────────────────────────┘
The right panel would have two important tabs:

Design — controls the selected element.

Suggestions — provides creative recommendations, captions and platform guidance.

Avoid overcrowding the workspace. Show relevant properties when an element is selected.
4. GitHub libraries worth using
I checked suitable open-source projects.
Repository	Purpose	Recommendation
React Konva	React-based interactive canvas	Recommended
Konva	Canvas, transformations, shapes and layers	Recommended with React Konva
Fabric.js	Interactive object-based canvas editor	Alternative
Color Thief	Dominant image colour extraction	Optional
Polotno Studio	Design editor layout inspiration	Reference only
Segment Anything 2	Object segmentation research	Future exploration


My preference is React Konva + existing Velora components + native Canvas colour extraction.

React Konva and Fabric.js are MIT-licensed. We should build our own interface and avoid introducing a complete third-party editor or commercially licensed design SDK.
5. Complete prompt for your coding AI
Copy the following prompt directly.
MASTER IMPLEMENTATION PROMPT — VELORA CAMPAIGN STUDIO
You are working on my existing production application, Velora.

Repository: https://github.com/Umgauthamram/velora.git

Local workspace: G:\projects\Velora

Production: https://veloradotai.vercel.app

Current known commit: 78a8706. Verify the actual current state before starting.

We have already implemented and verified a genuine image generation through the official fal Agent SDK using fal-ai/flux/schnell. The generated image is privately stored in Upstash Blob and available through the existing Studio conversation and the project named "Live SDK proof".

We are now implementing the final major product feature before recording the GoStudio.ai assignment demonstration.

The feature is called Campaign Studio.
Product objective
Allow users to transform a generated image, saved project image or uploaded photograph into editable, ready-to-publish campaign creatives for different social media platforms.

The feature should provide meaningful creative utility without consuming additional AI generation credits.

The user journey is:

Select image → Choose campaign format → Customize design → Receive contextual recommendations → Export creative.

This must feel like a natural extension of Velora.
Non-negotiable requirements
1. Do not trigger any fal generation.
2. Do not call fal Agent SDK for Campaign Studio.
3. Do not perform a live provider probe.
4. Do not use Gemini, OpenAI, NVIDIA, Hugging Face inference APIs or any external AI generation service.
5. Do not consume image tickets, video tickets or AI budget.
6. Do not modify .env.local.
7. Keep .env.example at AI_DAILY_BUDGET_USD=0.00.
8. Keep ALLOW_UNBOUNDED_AGENT_SPEND=false.
9. Never print, expose or commit credentials.
10. Preserve the existing Studio, Projects, Skills, Admin, authentication and generation functionality.
11. Preserve the existing landing page and animations.
12. Do not redesign the application.
13. Preserve the existing dark and light themes.
14. Do not introduce unnecessary backend services.
15. Do not introduce native C++ dependencies.
16. Do not modify production environment variables.
17. Do not push, deploy or create remote commits without explicit permission.
18. Do not change existing real generated assets or their storage records.
19. Do not present deterministic recommendations as AI-generated suggestions.
20. Do not implement automatic object segmentation or generative background reconstruction in this release.
This is a deadline-sensitive implementation. Deliver a stable, working vertical slice before attempting optional improvements.
Phase 44 — Repository inspection and stable baseline
Before writing code:
- Read AGENTS.md.
- Follow Veeshree repository instructions.
- Inspect docs/memory/constraints.md.
- Inspect docs/memory/current-state.md.
- Inspect docs/memory/tasks.md.
- Check relevant architectural decisions and rejected approaches.
- Read relevant installed Next.js documentation from node_modules/next/dist/docs/.
- Inspect Git status, latest commits and existing modifications.
The repository currently may contain uncommitted documentation updates in:
- README.md
- docs/one-page-writeup.md
- .env.example
Preserve these changes.

Inspect the existing implementation in:
- components/studio/StudioWorkspace.tsx
- components/studio/GenerationProgressCard.tsx
- components/studio/SaveToProjectModal.tsx
- components/studio/ImageCompareModal.tsx
- components/projects/ProjectsGallery.tsx
- components/layout/AppShell.tsx
- app/projects/page.tsx
- app/api/assets/[id]/route.ts
- app/api/uploads/route.ts
- lib/storage/blob.ts
- lib/storage/upload-validation.ts
- lib/db/ownership.ts
- lib/auth/session.ts
- lib/skills/presets.ts
- Existing theme tokens and reusable UI components.
Understand the existing asset ownership chain, signed URL handling, authentication boundaries, responsive layout and navigation.

Record the initial test results before making changes.

Run:
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
Do not run any provider verification or paid generation scripts.
Phase 45 — Campaign Studio architecture
Create an authenticated route:

/campaign

Support:
- /campaign
- /campaign?assetId=<owned-asset-id>
Reuse existing authentication and session validation.

The editor must support three entry points.
Entry point 1 — Studio
For completed, supported image assets, add a Create campaign action alongside the existing image actions.

Preserve existing actions:
- Edit
- Animate
- Save
- Download
Ensure the action row wraps correctly on smaller screens.

Do not display this action for videos, unsupported assets, incomplete jobs or simulated SVG placeholders.
Entry point 2 — Projects
Add a Create campaign action for each supported saved image inside a project.

Use the existing owned asset ID.

Do not expose raw private storage keys.
Entry point 3 — Campaign Studio
Provide an accessible Campaign Studio entry through the existing authenticated navigation, consistent with the current navigation layout.

When entered without a selected image, show a minimal empty state.

Title:

Create a campaign

Description:

"Turn a saved image or upload into a ready-to-publish design."

Actions:
- Upload image
- Choose from projects
Support drag-and-drop and normal file selection.

Use the existing icons and component system.
Architecture guidance
Prefer a modular structure containing responsibilities equivalent to:
- Campaign workspace
- Campaign canvas
- Campaign toolbar
- Layer panel
- Properties panel
- Template picker
- Format selector
- Suggestions panel
- Export dialog
- Campaign state and history
- Template definitions
- Layout calculations
- Colour extraction
- Recommendation rules
- Export utilities
- Asset loading utilities
Keep canvas interaction client-side.

Keep authenticated private asset access server-side.

Avoid unnecessary database schema changes.
Phase 46 — Interactive canvas engine
Prefer konva and react-konva if compatible with the installed React, Next.js, TypeScript and project constraints.

Check package compatibility and licensing before installation.

Do not install both Konva and Fabric.js.

Do not install native canvas implementations, heavy design suites or unnecessary UI libraries.

Reuse existing React state patterns. Prefer a reducer and serializable document model over another global state library.

Load the canvas client-side so browser-only APIs do not break server rendering or production builds.
Canvas requirements
The canvas should support independent editable elements.

Required element types:
1. Background
2. Source image
3. Brand text
4. Headline
5. Supporting text
6. Call-to-action element
7. Uploaded logo
8. Optional decorative shape
9. Optional colour overlay
Each layer should have an appropriate set of properties:
- Unique ID
- Type
- Display name
- Position
- Width and height
- Scale
- Rotation
- Opacity
- Visibility
- Locked state
- Layer order
- Type-specific content and styling
Use a consistent document coordinate system.

Canvas zoom must affect only the viewport.

Exported dimensions must be independent of screen resolution or browser zoom.
Core interactions
Implement:
- Click to select.
- Drag to move.
- Resize through visible handles.
- Proportional resizing for images.
- Edit text using a properties panel and preferably double-click.
- Deselect by clicking outside an element.
- Delete selected editable elements.
- Duplicate selected layers.
- Bring forward.
- Send backward.
- Toggle visibility.
- Lock and unlock.
- Undo and redo.
- Reset current composition with confirmation.
- Fit canvas to available workspace.
Provide selection outlines using the existing Velora primary colour.

Selection outlines and resize handles must never appear in exported images.

Avoid excessive React state updates during dragging.

Commit a single history operation when a drag or resize interaction ends.

Limit history to a reasonable number of recent states, such as 30.

Keep decoded image resources outside the serializable history to avoid memory duplication.
Keyboard shortcuts
Support where practical:
- Ctrl/Cmd + Z — Undo
- Ctrl/Cmd + Shift + Z — Redo
- Ctrl/Cmd + D — Duplicate
- Delete or Backspace — Delete selected layer
- Arrow keys — Move selected layer
- Shift + Arrow — Move in larger increments
- Escape — Deselect
Do not intercept shortcuts when typing inside text inputs or editable content.
Important scope distinction
The uploaded or saved photograph is a flattened image layer.

Users can independently edit elements added inside Campaign Studio.

Do not claim that existing objects inside arbitrary photographs have been automatically extracted or made independently editable.
Phase 47 — Image loading, privacy and upload security
Reuse the existing image validation rules where applicable.

Supported formats:
- JPEG
- PNG
- WebP
Maximum upload size: 4 MB, consistent with existing Velora validation.

Validate:
- File signature.
- Actual decodability.
- Supported MIME type.
- Image dimensions.
- Reasonable decoded pixel limits.
Reject unsupported SVG, animated media and malformed files gracefully.

For direct Campaign Studio uploads, prefer browser-local processing using temporary object URLs.

Do not upload local campaign images to any external AI service.

Do not persist uploaded files without a user action requesting persistence.

For existing saved assets:
- Verify the current session.
- Verify asset ownership.
- Use the existing asset ID.
- Preserve private asset access.
- Never expose raw storage credentials.
Critical canvas export requirement
The current /api/assets/[id] implementation can redirect to a signed private Blob URL.

A visible image does not guarantee that browser Canvas export will succeed.

Ensure that the final image bytes are loaded through a CORS-compatible mechanism.

If the existing signed URL flow taints the canvas or blocks browser fetches, implement a narrowly scoped, authenticated, same-origin asset response for Campaign Studio.

The server must:
- Accept an owned asset ID only.
- Resolve the object through trusted storage metadata.
- Validate the authenticated owner.
- Return validated image bytes with the correct MIME type.
- Avoid arbitrary URL fetching.
- Enforce size limits.
- Set suitable private caching headers.
- Avoid logging signed URLs or sensitive values.
Never implement an unrestricted image proxy.

Verify that the existing saved fal PNG can be rendered, processed for colours and exported successfully through this architecture.

Clean up temporary object URLs, image resources and canvas resources when assets change or the editor unmounts.
Phase 48 — Templates and responsive formats
Implement professional, restrained campaign templates.
Template 1 — Minimal Luxury
Use:
- Warm neutral backgrounds.
- Strong product photography.
- Elegant typography.
- Generous but controlled spacing.
- Small brand identifier.
- Short headline.
- Minimal CTA.
Suitable for perfumes, cosmetics, skincare and premium products.
Template 2 — Editorial
Use:
- Asymmetrical composition.
- Large typography.
- Offset product placement.
- Editorial spacing.
- Strong visual hierarchy.
- Subtle colour blocks.
Suitable for fashion, lifestyle and creative campaigns.
Template 3 — Bold Launch
Implement after the first two are working.

Use:
- Strong headline.
- High contrast.
- Clear CTA.
- Product-focused layout.
- Simple geometric accents.
Suitable for product announcements and social promotions.

Templates must be composed of editable layers.

Do not use static screenshots as templates.
Format presets
Support at least:
Format	Resolution
Square	1080 × 1080
Portrait	1080 × 1350
Story	1080 × 1920
Landscape	1920 × 1080


Add LinkedIn 1200 × 627 if the primary formats are stable.

When switching formats:
- Preserve the user's text.
- Preserve uploaded image references.
- Preserve brand identity and colours.
- Preserve font choices.
- Maintain product aspect ratio.
- Apply format-aware layout rules.
- Avoid clipping text.
- Keep editable layers within sensible boundaries.
- Avoid stretching the source image.
- Preserve intentional adjustments where possible.
Use format-specific layout anchors and normalized positions.

Provide safe-area guides for Story layouts.

Safe-area guides must not be exported.

Avoid forcing the user to rebuild their campaign when changing formats.
Phase 49 — Automatic colour palette extraction
Implement browser-local dominant colour extraction from the selected source image.

Use native Canvas sampling and deterministic colour quantization or clustering.

Avoid unnecessary dependencies.

Requirements:
- Downsample the source image for analysis.
- Ignore transparent pixels.
- Avoid returning nearly identical colours.
- Produce approximately five useful colours.
- Include readable hexadecimal values.
- Provide a copy action.
- Provide a way to apply a colour to a selected layer.
- Provide an Apply palette action.
Automatically suggest appropriate colours for:
- Background
- Primary text
- Secondary text
- CTA background
- CTA text
- Decorative elements
Use readable foreground/background contrast.

If the source image is mostly monochrome, provide sensible neutral variations.

Do not artificially inject Velora's interface colours into the exported design.

Keep this distinction:
- Velora interface follows existing teal branding.
- Campaign artwork follows the selected image and user brand.
If extraction fails, keep the editor usable with editable defaults.

Never send image pixels to an external service.
Phase 50 — Contextual campaign recommendations
Implement a deterministic recommendation system using curated local copy and platform-specific rules.

No external AI or paid API calls.

Display this area as Suggestions.

Avoid labels such as AI-generated captions unless genuine model inference exists.
Campaign context
Allow users to provide or edit:
- Brand name
- Product name
- Product category
- Target audience
- Campaign objective
- Tone of voice
- Platform
Suggested categories:
- Perfume and beauty
- Fashion
- Footwear
- Electronics
- Food and beverage
- Home and lifestyle
- General product
Suggested objectives:
- Product launch
- Brand awareness
- Product showcase
- Promotion
- Engagement
Suggested tones:
- Premium
- Minimal
- Bold
- Friendly
- Professional
When an existing generated asset contains an authorized original prompt, use relevant keywords to suggest a starting category and product description.

Keep these suggestions editable.

For arbitrary uploads without usable metadata, ask for a short product description.

Do not infer unsupported image semantics.
Recommended outputs
Produce:
- Short headline
- Supporting sentence
- Call to action
- Social caption
- Relevant optional hashtags
- Suggested publishing use
- Composition guidance
- Platform-specific placement guidance
Provide at least three meaningful alternatives for common combinations.

Recommendations should adapt to the category, selected format, objective and tone.

Avoid generic repetitive text, fabricated claims, invented discounts, unsupported product benefits and fake urgency.

Do not automatically invent product prices.
Example campaign
Brand: NOIR

Product: Luxury perfume

Tone: Premium

Objective: Product launch

For Story:
- Headline — Make your presence unforgettable.
- Supporting line — Discover a fragrance of your own.
- CTA — Discover NOIR.
- Guidance — Keep the product visible and reserve space near the bottom for a link sticker.
For Square:
- Headline — A scent that speaks before you do.
- Supporting line — Discover the NOIR collection.
- CTA — Explore now.
- Guidance — Use a focused composition and a short introductory caption.
For Landscape:
- Headline — Your signature. Your scent.
- Supporting line — Meet the NOIR collection.
- CTA — Explore collection.
- Guidance — Use the product on one side and the headline on the other.
Actions
Each relevant suggestion should support:
- Apply to design.
- Apply individual headline.
- Apply individual supporting text.
- Apply CTA.
- Copy caption.
- Copy hashtags.
- Another suggestion.
Applying suggestions must create an undoable change.

Avoid overwriting user-written copy without an explicit action.

Keep social captions separate from artwork text.
Phase 51 — Existing Velora UI/UX integration
Preserve the current visual identity.

Use:
- Existing application shell.
- Existing CSS variables.
- Existing typography.
- Existing dark and light themes.
- Existing teal primary colour.
- Existing Lucide icons.
- Existing Sonner notifications.
- Existing modal and button styles.
- Existing spacing and border conventions.
Do not introduce:
- Purple or violet UI accents.
- Unrelated gradients.
- Oversized headings.
- Unnecessary dashboard cards.
- Large marketing paragraphs inside the editor.
- Excessive rounded elements.
- Emojis.
- A second unrelated design system.
Desktop layout
Top toolbar:
- Back
- Campaign Studio title
- Campaign name
- Undo
- Redo
- Reset
- Export
Left panel:
- Templates
- Layers
- Text
- Images
- Brand colours
Centre:
- Neutral workspace
- Responsive canvas
- Selection handles
- Optional alignment guides
- Zoom controls
- Format switcher
Right panel:

Two primary tabs:
1. Design
2. Suggestions
Design displays the selected element's properties.

Suggestions displays recommendations, captions and publishing guidance.

Avoid displaying every possible setting simultaneously.
Responsive behaviour
Desktop:
- Full editor layout with collapsible controls.
- Avoid unnecessary horizontal page scrolling.
Tablet:
- Collapsible side panels.
- Larger canvas area.
Mobile:
- Central preview.
- Bottom toolbar.
- Properties and suggestions in bottom sheets or appropriate responsive panels.
- Touch-friendly manipulation.
- Accessible export button.
Preserve existing app navigation.

Test the editor at approximately 1440, 1280, 1024, 768 and 390 pixel viewport widths.
Accessibility
- Label interactive controls.
- Preserve keyboard focus visibility.
- Support accessible buttons and form controls.
- Allow numerical or alternative controls for positioning.
- Respect reduced-motion preferences.
- Ensure all actions are usable without relying exclusively on icons or hover.
Phase 52 — Export engine
Implement reliable browser-local export.

Required:
- PNG export.
- Exact selected resolution.
- Correct font rendering.
- Correct image placement.
- Correct background rendering.
- Hidden layers excluded.
- No editor handles.
- No selection outlines.
- No safe-area overlays.
- No Velora watermark.
- No interface elements.
Use deterministic filenames such as:
- noir-square-1080x1080.png
- noir-story-1080x1920.png
- noir-portrait-1080x1350.png
Sanitize filenames.

Wait for required image decoding and fonts to load before export.

Prefer Blob-based downloads to large base64 strings.

Use a clean export render or equivalent implementation that is independent of viewport scaling.

Show an export loading state.

Prevent repeated rapid clicks from starting unnecessary duplicate exports.

Provide clear success and failure feedback.

If possible, support JPEG export after PNG is stable.
Optional improvements
Only implement after the core flow passes all checks:
- Export all formats as ZIP.
- Export transparent PNG.
- Save exported artwork into an existing private project through explicit user action and existing validated storage flows.
Do not delay the core release for these extras.
Phase 53 — State, error handling and reliability
Campaign Studio should preserve the original source asset at all times.

Editing must be non-destructive.

Do not overwrite the saved fal image.

For this release, prefer in-memory campaign state.

Display a clear warning before leaving a modified design if it has not been exported.

Do not store private image bytes, sensitive user information or signed URLs in localStorage.

Do not claim automatic campaign persistence unless it is genuinely implemented.

Handle:
Scenario	Expected behaviour
Invalid asset ID	Show unavailable asset state
Unauthorized asset	Deny access without revealing ownership
Expired session	Return to authentication appropriately
Unsupported file	Explain accepted formats
File too large	Explain the 4 MB limit
Corrupted file	Request a valid image
Asset loading failure	Provide retry and alternative upload
Canvas initialization failure	Show recoverable error
Colour extraction failure	Retain default editable colours
Export failure	Preserve the active design
Clipboard failure	Allow manual text selection
Navigation with unsaved changes	Warn before leaving


Use existing application error conventions.

Avoid exposing stack traces, storage URLs, internal provider details and credentials.
Phase 54 — Tests and actual browser verification
Add focused automated tests for the new functionality.

Cover:
- Campaign document initialization.
- Layer ordering.
- Layer duplication.
- Undo and redo.
- Locked layer behaviour.
- Format conversion.
- Aspect ratio preservation.
- Layout boundaries.
- Colour extraction.
- Foreground contrast selection.
- Recommendation rules.
- Empty campaign context.
- Filename sanitization.
- Export dimension calculation.
- Supported upload types.
- Unsupported file rejection.
- Ownership checks if a new asset route is introduced.
Preserve existing tests.

Run:
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
- git diff --check
Do not bypass TypeScript checks, disable existing security checks or remove failing tests to obtain a passing result.
Browser rehearsal 1 — Existing real fal image
Using the existing authenticated session where available:
1. Open Studio.
2. Open the existing matte-black perfume bottle conversation.
3. Select Create campaign.
4. Confirm the existing image loads.
5. Choose Minimal Luxury.
6. Enter NOIR as the brand.
7. Select perfume as the category.
8. Choose Premium tone.
9. Apply a suggested headline.
10. Apply the extracted image palette.
11. Move and resize a text layer.
12. Change format from Square to Story.
13. Confirm the photograph remains proportionate.
14. Export PNG.
15. Open the downloaded file.
16. Verify actual PNG format and pixel dimensions.
17. Confirm there are no selection handles or editor controls in the output.
18. Confirm the original saved asset is unchanged.
Browser rehearsal 2 — Projects
1. Open Projects.
2. Open Live SDK proof.
3. Select Create campaign.
4. Confirm the same saved photograph loads.
5. Edit the campaign.
6. Export successfully.
Browser rehearsal 3 — Upload
1. Open Campaign Studio directly.
2. Upload an authorized local JPEG, PNG or WebP test image.
3. Verify palette extraction.
4. Enter product details.
5. Apply a recommendation.
6. Change formats.
7. Upload a transparent logo if a test fixture is available.
8. Export the artwork.
9. Verify the result.
Browser rehearsal 4 — Security and spending
Confirm through network inspection and available read-only evidence:
- Zero new generation submissions.
- Zero calls to /api/generations from Campaign Studio.
- Zero fal Agent generation calls.
- Zero new image ticket consumption.
- Zero video ticket consumption.
- Zero campaign-related AI spend.
- No accidental upload to third-party services.
- No exposure of storage credentials.
- No unauthorized asset access.
Do not invoke any real generation to verify these requirements.

If a browser session or test account is unavailable, report the limitation honestly.

Do not mark unperformed browser tests as passed.
Phase 55 — Documentation and final handoff
Update:
- README.md
- docs/one-page-writeup.md
- docs/memory/current-state.md
- docs/memory/tasks.md
Preserve the existing verified fal Agent test evidence.

Keep the distinction between:
- Genuine local fal Agent image generation.
- Vercel Demo mode.
- Campaign Studio's browser-local editing.
- Deterministic copy recommendations.
- Unverified live image editing.
- Deferred video generation.
Correct existing README absolute Windows filesystem links to relative repository links.

Add clear reviewer instructions for Campaign Studio, including how reviewers can upload their own image and use the editor without AI credits.

Keep the write-up to approximately one page.

Update V1 to include the functionality that genuinely works.

Keep the following in ordered V2 where appropriate:
1. Live reference-based image editing verification.
2. AI-powered automatic object separation.
3. Generative background reconstruction.
4. Motion campaign and video export.
5. Persistent editable campaigns.
6. Expanded browser and concurrency testing.
Do not claim capabilities that remain unfinished.
Final evidence report
Return:
1. Git branch and working tree status.
2. Changed files and their purpose.
3. Dependencies added, versions and licences.
4. Campaign Studio architecture summary.
5. Implemented features.
6. Deferred features.
7. Lint, typecheck, tests and build results.
8. Browser test results.
9. Exported image dimensions and format.
10. Evidence of zero AI generations and unchanged tickets where verifiable.
11. Screenshots of the working editor and exported design where available.
12. Known limitations.
13. Whether the implementation is safe to commit.
14. Whether the application is ready for recording.
15. Exact remaining manual verification steps.
Do not push or deploy.

Do not expose secrets in your report.
Delivery priorities
If time becomes limited, complete these first:

P0 — Required before recording
- Saved-image entry.
- Direct image upload.
- Editable image and text layers.
- Two templates.
- Three aspect ratios.
- Editable headline, brand and CTA.
- Automatic colour palette extraction.
- Platform-specific suggestions.
- Apply suggestion and copy caption.
- Undo and redo.
- Reliable PNG export.
- Existing UI/UX preserved.
- Zero additional AI generations.
P1 — Complete if stable
- Logo upload.
- Layer visibility and locking.
- Additional format.
- Third template.
- Alignment guides.
- Keyboard shortcuts.
- JPEG export.
P2 — Defer if necessary
- ZIP export.
- Persistent editable campaigns.
- Advanced shapes.
- Object segmentation.
- Generative editing.
- Motion export.
Target the smallest polished implementation that demonstrates the complete creative workflow within the remaining deadline.

Start by inspecting the repository, then implement and verify the feature. Do not stop after returning a plan