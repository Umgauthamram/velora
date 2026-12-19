MASTER PROMPT — VELORA CAMPAIGN STUDIO FINAL DESIGN, ENGINEERING AND RELEASE POLISH
You are working on Velora, my existing GoStudio.ai Product Engineering internship assignment.

Repository: https://github.com/Umgauthamram/velora.git

Local workspace: G:\projects\Velora

Production: https://veloradotai.vercel.app

Last independently reviewed commit: 55310d0.

Verify the current branch, working tree and commit before starting.

Today is 19 December 2026. We have limited time remaining before recording and submission.

This is the final major development round.

The objective is to improve the existing Campaign Studio into a professional, visually impressive creative editor, resolve confirmed bugs, improve the exported artwork, strengthen suggestions, verify the complete workflow and finalize the submission documentation.

Do not rebuild Velora.

Do not redesign the existing application interface.

Preserve the current UI/UX, brand, design tokens, navigation, visual language and existing working features.

The visual improvements should primarily affect the campaign artwork, canvas editing experience and composition quality.
Primary product direction
Campaign Studio should help a creator transform one photograph into professional advertising artwork.

The current default composition frequently places an image in a rectangular frame in the middle, followed by a headline, description and CTA button.

Move beyond this repetitive composition.

Create original, professionally designed templates featuring full-bleed photography, typography integrated with imagery, asymmetrical layouts, editorial art direction, colour grading and editable depth effects.

A user should be able to create a premium perfume advertisement by applying a filter, positioning oversized typography behind the bottle and adding elegant supporting information beneath it.
Mandatory restrictions
1. Absolutely no new fal generations.
2. No live fal Agent SDK generation or editing requests.
3. No provider probes.
4. No new inference API integrations.
5. No Gemini, OpenAI, NVIDIA or hosted segmentation requests.
6. No AI ticket deductions.
7. No additional AI spending.
8. Do not modify .env.local.
9. Do not modify production environment variables.
10. Keep .env.example at AI_DAILY_BUDGET_USD=0.00.
11. Keep ALLOW_UNBOUNDED_AGENT_SPEND=false.
12. Do not expose, print or commit credentials.
13. Do not modify the original generated photograph.
14. Do not delete or overwrite saved projects.
15. Do not change existing fal Agent generation behaviour unless an independently identified critical regression requires separate approval.
16. Preserve the authentication, authorization and private asset protections.
17. Do not introduce native C++ dependencies.
18. Do not install a second canvas engine.
19. Do not introduce a commercially licensed design SDK.
20. Do not push or deploy automatically.
21. Do not replace the existing landing page or application shell.
22. Do not falsely describe deterministic features as AI inference.
23. Do not claim automatic object separation when the user manually created a mask.
24. Do not introduce artificial loading delays or fake generation progress.
25. Preserve any unrelated existing changes.
Implement improvements locally and provide a complete evidence report.
Phase 56 — Baseline inspection and reference research
Read:
- AGENTS.md
- Relevant installed Next.js documentation in node_modules/next/dist/docs/
- docs/memory/constraints.md
- docs/memory/current-state.md
- docs/memory/tasks.md
- Relevant architectural decisions.
- docs/memory/rejected.md
- Existing Campaign Studio implementation notes.
Inspect the current implementation thoroughly.

Pay particular attention to:
- app/campaign/page.tsx
- app/api/campaign/assets/[id]/route.ts
- components/campaign/CampaignCanvas.tsx
- components/campaign/CampaignWorkspace.tsx
- components/campaign/CampaignToolbar.tsx
- components/campaign/ExportDialog.tsx
- components/campaign/FormatSelector.tsx
- components/campaign/LayerPanel.tsx
- components/campaign/PropertiesPanel.tsx
- components/campaign/SuggestionsPanel.tsx
- components/campaign/TemplatePicker.tsx
- lib/campaign/asset-loader.ts
- lib/campaign/export.ts
- lib/campaign/history.ts
- lib/campaign/palette.ts
- lib/campaign/recommendations.ts
- lib/campaign/templates.ts
- lib/campaign/types.ts
- tests/campaign.test.ts
Study these official and open-source references:
- https://github.com/konvajs/konva
- https://github.com/konvajs/react-konva
- https://github.com/nhn/tui.image-editor
- https://konvajs.org/docs/clipping/Clipping_Function.html
- https://konvajs.org/docs/filters/Multiple_Filters.html
- https://konvajs.org/docs/data_and_serialization/High-Quality-Export.html
- https://github.com/indestructible-type/Bodoni
- https://github.com/googlefonts/AntonFont
Research additional maintained open-source references for interactive canvas editors, advertising composition, editable typography and responsive social media design templates if useful.

Inspect licenses before reusing any implementation.

Preserve required attribution and license notices.

Do not copy proprietary templates, photographs, logos or commercial design assets.

Do not clone an entire unrelated editor into Velora.

Use original compositions and adapt suitable implementation techniques to the existing architecture.

Run the initial baseline:
- git status -sb
- git log -3 --oneline
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
- git diff --check
The previously verified baseline was 44 passing tests across seven files.
Phase 57 — Fix incorrect export dimensions
This is a confirmed production bug.

The following files were exported through the deployed Campaign Studio and inspected directly:
Format	Expected	Actual
Square	1080 × 1080	1079 × 1079
Story	1080 × 1920	1079 × 1919


The current export logic uses an inverse zoom pixel ratio, which appears susceptible to rounding errors.

Investigate and correct the root cause.
Requirements
- Export using exact integer document dimensions.
- Keep viewport zoom independent from output resolution.
- Prefer a clean export render at document coordinates.
- Reuse the same rendering definitions for preview and export.
- Avoid scaling an already low-resolution preview bitmap into the final artwork.
- Ensure export is independent of device pixel ratio.
- Preserve source image quality.
- Include fonts, masks, filters and artwork.
- Exclude selection handles, safe areas, guides, tooltips and editor controls.
- Ensure hidden elements remain hidden.
- Ensure all required fonts and images are ready.
- Prefer Blob-based export to unnecessary large base64 strings.
- Release temporary export resources after use.
Support:
Format	Exact dimensions
Square	1080 × 1080
Portrait	1080 × 1350
Story	1080 × 1920
Landscape	1920 × 1080
LinkedIn	1200 × 627


Verify exports at zoom levels including:
- 25%
- 33%
- 48%
- 53%
- 67%
- 100%
- 125%
Include an automated regression that verifies exact rendered bitmap dimensions.

A MIME-type mapping test is insufficient.

Verify actual downloaded PNG files using their decoded dimensions or PNG headers.

Do not mark this issue resolved based on code inspection alone.
Phase 58 — Fix image proportions, cropping and positioning
The previous browser rehearsal confirmed that a square upload was compressed into a rectangular product image layer.

Current default dimensions are based on fixed proportions of the design canvas.

Implement a reliable image-fitting system.
Image fitting modes
Fit
- Display the full photograph.
- Preserve its natural aspect ratio.
- Centre it inside the available frame.
Fill
- Cover the target frame.
- Preserve its natural aspect ratio.
- Crop overflow proportionally.
- Allow repositioning of the crop.
Original
- Provide a natural proportional starting size.
- Constrain oversized images to the available workspace.
Editing controls
- Move image.
- Proportional resize.
- Image zoom.
- Crop position.
- Rotation.
- Flip horizontally if straightforward.
- Reset image positioning.
- Lock aspect ratio by default.
Track the image's natural width and height.

Store crop and positioning information using resolution-independent values.

Support portrait, square, landscape and unusually wide images.

Ensure that no template, format switch, resize or export unintentionally stretches a product.

When switching formats, preserve user-selected focal positioning.

An existing perfume bottle should remain visually proportionate in every format.
Phase 59 — Professional campaign composition engine
This phase is essential.

The output should resemble professional art direction.

Stop using a centered photograph with identical headline, description and CTA placement for every template.

Develop an original composition system.
Design principles
- Use full-bleed photography where appropriate.
- Use negative space intentionally.
- Establish strong typography hierarchy.
- Use asymmetrical positioning.
- Allow text to overlap photography.
- Provide controlled text contrast.
- Use restrained supporting information.
- Make CTA buttons optional.
- Avoid mandatory rounded rectangles.
- Avoid placing every product inside a card.
- Avoid large unnecessary gaps.
- Keep design elements aligned to a consistent grid.
- Respect reading order.
- Avoid using Velora application colours in exported artwork unless the user chooses them.
- Avoid inserting fake product specifications, awards, advertising claims or statistics.
Design each template for its intended publishing format.
Template A — Luxury Editorial
This is the primary demonstration template.

Suitable for perfume, premium skincare, fashion accessories and luxury products.

Design direction:
- Full-bleed image.
- Warm ivory, charcoal and natural stone tones.
- Elegant serif typography.
- Oversized brand name near the upper portion of the composition.
- Optional brand typography behind the product through the foreground mask.
- Small, widely tracked category label.
- A short supporting line.
- Minimal footer information.
- Optional editorial divider.
- Restrained colour treatment.
- Optional subtle vignette.
Suggested example:

Brand: NOIR

Headline: Your signature. Your scent.

Supporting text: Discover a fragrance of your own.

CTA: Discover NOIR.

Use a text link or understated typography for the CTA where appropriate.

Do not force a teal button.
Template B — Bold Typography
Suitable for footwear, streetwear, fitness and product launches.

Design direction:
- Oversized condensed typography.
- Heavy display font.
- Asymmetric product placement.
- Edge-to-edge artwork.
- One dominant colour accent.
- Optional outlined typography.
- Selected elements overlapping intentionally.
- Strong short headline.
- Minimal supporting copy.
Example:

Headline: MOVE DIFFERENT.

Supporting text: Made for your next move.
Template C — Modern Magazine
Suitable for fashion, personal branding, lifestyle and premium campaigns.

Design direction:
- Large magazine-style masthead.
- Optional foreground overlap.
- Small editorial descriptions.
- Dramatic type scale contrast.
- Subtle secondary labels.
- Optional vertical text.
- Restrained framing.
Any issue numbers, dates or editorial labels must be user-editable and optional.
Template D — Minimal Product
Suitable for cosmetics, home products and electronics.

Design direction:
- Clean product-focused layout.
- Light or dark neutral background.
- Deliberate use of a large photograph.
- Small brand identifier.
- Short, elegant headline.
- Clear supporting copy.
- No unnecessary borders or decoration.
Template E — Cinematic Campaign
Suitable for fragrance, film-inspired marketing and luxury branding.

Design direction:
- Dark photographic treatment.
- Full-bleed composition.
- Restrained warm light.
- Soft gradient to protect text readability.
- Large cinematic title.
- Minimal supporting details.
- Subtle vignette.
Template F — Website Hero
Suitable for website and landscape use.

Design direction:
- Left-aligned typography with product on the right, or mirrored variation.
- Clear separation between product and copy.
- Strong hierarchy.
- Optional CTA.
- Balanced image coverage.
- Avoid text covering the primary subject.
Implement at least three genuinely distinct, polished templates first.

Prioritize Luxury Editorial, Bold Typography and Minimal Product.

Add remaining templates only after the first three are visually verified.

Templates must contain independently editable design layers.

Do not use rendered template screenshots as the final composition.
Template previews
Replace text-only template selection with small visual thumbnails where feasible.

Generate thumbnails locally from template definitions and the selected image.

Throttle thumbnail creation.

Avoid creating multiple full-resolution canvases.

Display the actual composition style.

The active template indicator must match the real document.

On initial entry, initialize the selected template correctly. The previous editor displayed Minimal Luxury as selected while rendering a separate default layout.
Phase 60 — Format-specific layout engine
Replace naive proportional movement with composition-aware format adaptation.

Use format-specific constraints, anchors, margins and focal positioning.
Square
- Balanced visual hierarchy.
- Product and headline should occupy meaningful space.
- Avoid excessive empty margins.
Portrait
- Product photography should occupy a larger proportion of the vertical composition.
- Supporting content should remain compact.
- Preserve readability.
Story
The previous exported Story had a large empty gap between the image and headline.

Correct this specifically.
- Use a vertical composition.
- Prefer full-bleed imagery.
- Position the product deliberately.
- Integrate headline and supporting copy into available photographic space.
- Keep important content within configurable safe areas.
- Avoid placing essential text near interface overlays.
- Do not export guide lines.
Landscape
- Prefer a horizontal split composition or full-bleed negative-space layout.
- Keep text on one side.
- Keep the primary product visible on the other side.
LinkedIn
- Use a professional hierarchy.
- Prioritize readability at smaller preview sizes.
- Avoid overly decorative elements.
Preserve edits
When changing formats, preserve:
- Brand name.
- Product name.
- User-edited text.
- Source image.
- Selected filter.
- Colours.
- Font choices.
- Logo references.
- Foreground mask coordinates.
- Text visibility.
- Custom additions.
- Focal positioning.
Distinguish between template-owned layers and manually created layers.

Do not discard user-created artwork when changing templates without warning.

Test long brand names and long headlines.

Implement bounded text fitting and wrapping.

If text cannot fit, provide a visible warning or editable solution instead of silently clipping the content.
Phase 61 — Photo filters and adjustments
Implement non-destructive image editing using existing browser-local Canvas and Konva capabilities.

No external image-processing service.

The original photograph must remain unchanged.
Required adjustments
- Brightness.
- Contrast.
- Saturation.
- Warmth or temperature.
- Grayscale.
- Vignette.
- Reset adjustments.
Optional adjustments
- Exposure.
- Highlights.
- Shadows.
- Subtle grain.
- Blur.
- Tint.
Implement optional adjustments only when they provide genuinely useful, predictable results.

Avoid adding controls that have no meaningful effect.
Filter presets
Create at least these:

Original

Unmodified photograph.

Studio Clean

Subtle brightness and contrast improvements.

Warm Ivory

Warm, restrained neutral treatment.

Cinematic

Controlled highlights, increased contrast and subtle colour grading.

Midnight

Darker shadows and restrained saturation.

Monochrome

Black-and-white treatment with professional contrast.

Vintage Film

Optional warm, softened treatment.

Provide a filter intensity slider with an accessible reset.

Display small preview thumbnails if practical.

Filters should apply only to the selected photograph.

Text, shapes and logos must retain their intended colours.

When using a foreground mask, both the base photograph and masked foreground must receive the exact same image treatment.

Prevent visible seams.

Use appropriate caching and cache invalidation.

Debounce expensive filter recomputation.

Update the preview smoothly during slider movement.

Record a single undo operation per completed slider interaction.

Recompute or render filters at appropriate resolution during export.

Do not export low-resolution filter preview textures.
Phase 62 — Advanced editable typography
The campaign artwork needs greater typography variety than the application UI.

Keep Velora's application font unchanged.

Introduce a small, curated set of properly licensed campaign fonts.

Preferred choices:
- Bodoni Moda.
- Anton.
- Playfair Display or Cormorant Garamond.
- Space Grotesk.
- Existing Geist or equivalent neutral sans-serif.
Use only fonts with suitable licenses.

Self-host or bundle through compatible dependencies.

Preserve font license files and attribution.

Avoid runtime dependence on remote font services.

Support:
- Font family.
- Font weight.
- Font size.
- Letter spacing.
- Line height.
- Alignment.
- Uppercase.
- Text colour.
- Opacity.
- Rotation.
- Optional outline.
- Optional shadow.
Provide useful typography presets:
- Editorial title.
- Luxury brand.
- Bold launch.
- Minimal caption.
- Supporting copy.
Enable users to create:
- Oversized brand names.
- Small, widely spaced labels.
- Large contrasting headlines.
- Bold outlined text.
- Elegant product taglines.
Ensure fonts render consistently between preview and exported PNG.

Wait for required font resources before measuring text.

Provide a fallback if a font cannot load.

Avoid unnecessary fonts, sliders and typography controls being visible at all times.

Display properties contextually when the corresponding text layer is selected.
Phase 63 — Depth Text and foreground masking
This is the primary visual differentiator.

Implement a browser-local feature that allows selected typography to appear behind a product or subject.
Important technical scope
Do not claim automatic AI object extraction.

Do not call a segmentation API.

Do not perform background reconstruction.

Do not download large model weights.

Implement reliable manual foreground masking using Konva clipping or equivalent local Canvas operations.
Expected user flow
1. Select photograph.
2. Select Define foreground.
3. Click points around the product silhouette.
4. Connect the final point to the first point.
5. Preview the selected foreground.
6. Confirm the selection.
7. Select an editable text layer.
8. Enable Behind subject.
9. Move or resize the typography.
10. Observe the product naturally covering the overlapping letters.
Required masking interactions
- Add polygon points.
- Display a live boundary preview.
- Close polygon.
- Undo previous point.
- Cancel selection.
- Confirm selection.
- Edit existing selection.
- Clear selection.
- Reject invalid selections with fewer than three usable points.
- Provide visible instructions.
- Support keyboard Escape.
- Prevent unrelated layer dragging while defining a mask.
If practical:
- Drag existing mask points.
- Allow small edge feathering.
- Provide zoom assistance.
- Add a brush or erase mode only after polygon masking works properly.
Rendering model
Maintain a consistent layer order:
1. Background.
2. Base photograph.
3. Selected behind-subject typography.
4. Clipped foreground from the same photograph.
5. Normal foreground text.
6. Logos and decorative elements.
The foreground and original photograph must share:
- Source image.
- Source crop.
- Transform.
- Position.
- Scale.
- Rotation.
- Filters.
- Colour adjustments.
Store mask points in normalized source-image coordinates.

Transform coordinates correctly at different zoom levels.

Preserve mask alignment through:
- Resizing.
- Cropping.
- Format changes.
- Template changes where compatible.
- Undo and redo.
- Final PNG export.
Do not allow the masked duplicate to drift away from its original photograph.

Do not display the mask editing outline in exported artwork.

Keep foreground rendering non-interactive outside mask editing mode.

Support existing transparent PNG images as an alternative foreground layer.
Demonstration target
Using the existing perfume bottle photograph:
- Apply a restrained luxury colour treatment.
- Add oversized NOIR typography.
- Define the perfume bottle foreground.
- Place the typography behind the bottle neck and cap.
- Add a short supporting line beneath the product.
- Export the final design.
The typography should be partially occluded by the bottle while remaining legible.

Do not hardcode coordinates, image IDs, product names or mask points for the existing test photograph.

The feature must work with arbitrary supported images.
Scope fallback
If reliable manual masking cannot be completed within the remaining development time, prioritize transparent foreground PNG support and independent layer ordering.

Do not ship a broken mask tool or simulate successful object extraction.
Phase 64 — Improve Campaign Studio workspace usability
Preserve the current Velora UI/UX.

The previous deployment required excessive page scrolling to move between template selection, the canvas, suggestions and export.

Correct this without redesigning the entire page.
Workspace requirements
- Keep the editor toolbar accessible.
- Use the available viewport height.
- Fit the entire artwork within the visible canvas workspace.
- Keep the properties panel independently scrollable.
- Avoid excessive empty canvas space.
- Recalculate fit through responsive container measurements.
- Support window resizing.
- Preserve zoom and pan behaviour.
- Allow collapsing the application sidebar.
- Ensure the export action remains accessible.
- Avoid horizontal application overflow.
The existing workspace contains repeated viewport-fitting effects. Consolidate duplicate handling and avoid unnecessary recalculations.
Properties panel
Organize controls into compact contextual sections:
- Templates.
- Design.
- Adjust.
- Text.
- Layers.
- Suggestions.
Use tabs or collapsible sections consistent with existing components.

Display only relevant editing controls for the selected layer.

When selecting a photograph, expose image adjustments.

When selecting text, expose typography.

When selecting a shape, expose geometry and colour.
Mobile
- Full-width canvas preview.
- Compact toolbar.
- Scrollable format selection.
- Accessible properties sheet.
- Touch-friendly controls.
- No clipped dialogs.
- No inaccessible export actions.
Test at:
- 1920 × 1080
- 1440 × 900
- 1366 × 768
- 1280 × 720
- 1024 × 768
- 768 × 1024
- 390 × 844
Preserve light and dark themes.
Phase 65 — Improve automatic colour palette behaviour
The existing palette extraction successfully produced five dominant colours from the saved perfume photograph.

Preserve this functionality.

Improve colour interaction.
Required behaviour
When a user chooses an extracted colour:
- Selected text changes its text colour.
- Selected shape changes its fill colour.
- Selected CTA changes its background colour.
- Selected overlay changes its colour.
- Selected background changes its background colour.
- No selected element defaults to background selection with a clear indication.
Provide:
- Copy HEX action.
- Apply colour action.
- Apply palette action.
- Accessible colour labels.
- Contrast-aware text suggestions.
Generate coherent design colour roles:
- Background.
- Primary text.
- Supporting text.
- Accent.
- CTA background.
- CTA text.
Avoid selecting similar foreground and background colours.

Preserve intentional user colour changes unless they explicitly apply a new palette.

Applying a palette should be undoable in one operation.

Do not insert Velora's teal colour into every exported design.
Phase 66 — Improve campaign copy and creative recommendations
The existing recommendation engine is too repetitive.

It currently initializes unrelated uploads with the NOIR perfume example.

Remove those hardcoded demonstration defaults from normal user sessions.

Use an empty or neutral initial campaign brief.
Campaign context inputs
- Brand name.
- Product name.
- Product category.
- Short product description.
- Target audience.
- Campaign objective.
- Tone.
- Platform.
- Selected artwork format.
Support categories:
- Fragrance.
- Beauty and skincare.
- Fashion.
- Footwear.
- Electronics.
- Food and beverage.
- Home and lifestyle.
- Fitness.
- General product.
Context initialization
For an existing generated image, use the original authorized prompt as a source of optional keyword-based suggestions when available through the existing ownership-safe data model.

Do not expose unrelated conversation contents.

For local uploads, allow the user to enter their product name and category.

Use extracted visual colours to suggest suitable colour palettes and visual treatments.

Do not claim semantic image recognition.
Recommendation engine
Build an understandable, deterministic, local recommendation system.

Use a curated content library with category, tone, format and objective combinations.

Provide at least three genuinely different alternatives for common scenarios.

Avoid merely replacing a brand name inside the same sentence.

Recommendations should include:
- Headline.
- Supporting copy.
- CTA.
- Social media caption.
- Hashtags.
- Suggested template.
- Suggested typography.
- Suggested colour treatment.
- Recommended publishing platform.
- Placement guidance.
- Explanation of why the composition is suitable.
Fragrance examples
Premium:
- Your signature. Your scent.
- A presence that stays.
- Find your signature.
Minimal:
- Quietly unforgettable.
- Discover NOIR.
- A fragrance of your own.
Bold:
- OWN THE NIGHT.
- LEAVE AN IMPRESSION.
- MAKE IT YOURS.
Footwear examples
- Move your way.
- Ready for the next step.
- Make every step yours.
Technology examples
- Designed around you.
- Meet your next upgrade.
- Less complexity. More possibility.
These are creative starting points. Keep them editable.
Platform behaviour
Instagram Story:
- Short headline.
- Compact supporting text.
- Suggested link sticker space.
- Action-oriented CTA.
Instagram Post:
- Strong headline.
- Short descriptive caption.
- Relevant hashtags.
- Product-centred recommendation.
Instagram Portrait:
- More vertical storytelling.
- Larger product emphasis.
- Supporting copy where suitable.
Website Hero:
- Clear value proposition.
- Short supporting sentence.
- Suitable CTA.
- Minimal decorative text.
LinkedIn:
- Professional tone.
- Concise business-friendly copy.
- Limited hashtags.
- Clear context.
Poster:
- Strong typographic hierarchy.
- Very short headline.
- Minimal supporting copy.
- Avoid unnecessary social hashtags.
Suggestion actions
Implement:
- Another suggestion.
- Apply all copy.
- Apply headline.
- Apply supporting text.
- Apply CTA.
- Copy caption.
- Copy hashtags.
- Preview recommended template.
- Apply recommended design with confirmation where existing artwork would change.
Show the full caption before copying.

Handle clipboard permission failures.

Only show a successful clipboard notification after the operation succeeds.

Provide selectable fallback text.
Content quality rules
- Proper capitalization.
- Natural grammar.
- No awkward phrases such as "Introducing Luxury perfume, tailored for Young professionals."
- Avoid unsupported discounts.
- Avoid fabricated scarcity.
- Avoid invented product availability.
- Avoid unsupported health or technical claims.
- Avoid unrelated hashtags.
- Never misrepresent deterministic recommendations as AI-generated copy.
Do not overwrite manually created text layers when applying template recommendations.

Use stable semantic layer identifiers for brand, headline, description and CTA.

Respect locked layers.

Every bulk recommendation application should produce one undoable operation.
Phase 67 — Improve reliability and editing safety
Image loading
The previous implementation rendered a placeholder rectangle while an image was loading.

Implement explicit states:
- Loading.
- Ready.
- Error.
- Unsupported.
- Retrying.
Disable export until all visible image assets are ready.

Show Retry and Change image controls after failures.

Do not silently export empty placeholders.

Handle session expiry and owned asset access errors appropriately.
Unsaved changes
Implement dirty-state tracking.

Warn before:
- Changing the active photograph.
- Discarding the current composition.
- Resetting modified artwork.
- Leaving an edited campaign.
- Refreshing where browser support permits.
Preserve current artwork if the user cancels.

Avoid unnecessary confirmation dialogs for unmodified campaigns.

Clearly communicate that editable campaign sessions are temporary if they are not persisted.

Do not store private image data, signed URLs or access tokens in localStorage.
Layer handling
Verify that locked layers cannot be modified through:
- Dragging.
- Resizing.
- Keyboard movement.
- Deletion.
- Bulk suggestions.
- Palette application.
- Property changes.
Verify undo and redo for:
- Dragging.
- Resizing.
- Filters.
- Typography.
- Masks.
- Template changes.
- Format changes.
- Layer ordering.
- Applying recommendations.
Additional assets
Support uploading a transparent PNG logo or another supported image as a separate layer if time permits.

Preserve transparency.

Manage object URLs safely.

Do not revoke an object URL while the active document or undo history still references it.

Avoid leaking resources when images change.
Saved asset endpoint
Review app/api/campaign/assets/[id]/route.ts.

Preserve authenticated ownership checks.

Unify the supported MIME policy between the page, uploader and asset endpoint.

Validate asset identifiers before database queries.

Apply trusted content-length or bounded streaming checks where practical.

Avoid reading unnecessarily large upstream responses into memory.

Do not introduce arbitrary external URL fetching.
Phase 68 — Automated regression testing
Extend the existing Campaign Studio tests.

Include meaningful coverage for:
1. Exact export dimensions at different zoom levels.
2. PNG export integrity.
3. Image aspect ratio preservation.
4. Fit and Fill crop calculations.
5. Portrait, square and landscape image handling.
6. Format switching.
7. User-copy preservation.
8. Long headline fitting.
9. Template selection and active state.
10. Palette application to selected layers.
11. Contrast-aware palette selection.
12. Filter reset.
13. Filter parameter boundaries.
14. Mask coordinate normalization.
15. Mask alignment after resize.
16. Mask alignment after format changes.
17. Locked-layer enforcement.
18. Undo and redo.
19. Recommendation alternatives.
20. Empty campaign brief defaults.
21. Non-perfume product recommendations.
22. Clipboard failure handling.
23. Upload size and signature validation.
24. Invalid image decoding.
25. Unauthorized saved asset access.
26. Image loading failure.
27. Export blocked while image is unavailable.
28. Unsaved changes handling.
Use existing test infrastructure where suitable.

Use actual browser-based verification for rendering behaviour that unit tests cannot accurately reproduce.

Do not add superficial tests merely to increase the test count.

Run:
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
- git diff --check
Fix failures properly.

Do not weaken checks or disable security protections.
Phase 69 — Complete browser rehearsal
Use an existing authenticated local or authorized preview session.

Do not trigger any AI generation.

Do not alter the production configuration.
Test A — Original saved fal image
1. Open Projects.
2. Open Live SDK proof.
3. Open the existing perfume photograph.
4. Select Create campaign.
5. Confirm the original image loads.
6. Confirm palette extraction works.
7. Confirm correct proportions.
8. Apply Luxury Editorial.
9. Apply Warm Ivory.
10. Enter brand NOIR.
11. Select Fragrance.
12. Select Premium.
13. Apply a suitable headline.
14. Define a foreground mask if implemented.
15. Place oversized typography behind the perfume bottle.
16. Add supporting copy.
17. Export PNG.
18. Inspect the actual downloaded file.
Test B — Format adaptation
Using the same campaign:
1. Switch Square to Portrait.
2. Switch Portrait to Story.
3. Switch Story to Landscape.
4. Switch Landscape to LinkedIn.
5. Return to Square.
Verify:
- Text preservation.
- Image proportions.
- Appropriate layout.
- No clipping.
- No unwanted overlap.
- Filter preservation.
- Foreground alignment.
- No missing layers.
- No editor guides in exported images.
Download and inspect all five output files.

Report the actual dimensions.
Test C — Independent uploads
Use authorized local test images.

Test:
- Square PNG.
- Landscape JPEG.
- Portrait PNG.
- WebP.
- Transparent logo.
- Invalid or oversized image.
Confirm direct uploads do not inherit the NOIR perfume demonstration content.

Verify that an unrelated photograph receives an appropriate neutral campaign brief.
Test D — Editing safety
Verify:
- Undo.
- Redo.
- Delete.
- Duplicate.
- Layer lock.
- Visibility.
- Palette application.
- Reset confirmation.
- Change-image confirmation.
- Clipboard success.
- Clipboard failure fallback.
- Export loading state.
Test E — No spending
Verify:
- No new /api/generations submissions from Campaign Studio.
- No Agent generation calls.
- No image ticket consumption.
- No video ticket consumption.
- No external inference requests.
- No campaign-related AI spending.
Do not manipulate existing budget reservations or ticket records.

If any verification cannot be completed, explicitly explain why.
Visual inspection
Review exported artwork at actual size and normal social-feed viewing size.

Check:
- Is the design visually balanced?
- Is the product clearly visible?
- Is the typography professional?
- Does the photograph remain proportionate?
- Does the layout match the platform?
- Are there unnecessary empty spaces?
- Does the typography have sufficient contrast?
- Are any characters accidentally clipped?
- Does the depth effect look natural?
- Does the result look like a usable advertisement?
Do not consider a design complete solely because its technical tests passed.
Phase 70 — Documentation, release readiness and handoff
Update:
- README.md
- docs/one-page-writeup.md
- docs/memory/current-state.md
- docs/memory/tasks.md
- Relevant existing Campaign Studio implementation notes.
README
Include Campaign Studio in V1.

Provide reviewer instructions:
1. Open the application.
2. Sign in.
3. Open Campaign Studio.
4. Upload a supported photograph or select an existing owned image.
5. Choose a template.
6. Edit typography and image adjustments.
7. Apply suggestions.
8. Export PNG.
Explain that Campaign Studio does not require additional fal generation credits.

Correct existing absolute Windows filesystem links.

Update test counts according to actual results.

Document new dependencies and licenses.

Explain any limitations of temporary campaign sessions.
Preserve the verified fal evidence
Document accurately:
- One genuine text-to-image test completed locally.
- Official fal Agent SDK.
- fal-ai/flux/schnell.
- Owner approval of the estimated $0.003.
- Genuine PNG output.
- One image ticket consumed.
- Final provider charge remained pending at the time of verification.
- $0.25 was the application daily test budget.
- $0.10 was the pending reservation.
- Completed chat refresh was verified.
- Real mid-run recovery remains unverified unless separately demonstrated.
- Video remains V2.
- Hosted Demo mode is clearly distinguished from genuine generation.
Do not perform another fal generation to update documentation.
One-page write-up
Keep it concise and readable.

State V1 and ordered V2 clearly at the top.

Explain:
- The original user problem.
- Why conversational generation matters.
- Why request recovery and spending controls matter.
- Why Campaign Studio was added.
- How one generated image becomes multiple usable creatives.
- Why local editing was chosen.
- The difference between manual masking and automatic segmentation.
- What was intentionally deferred.
- One concrete engineering lesson.
Avoid unnecessary implementation jargon.
Final evidence report
Return:
1. Starting and ending Git status.
2. Changed files.
3. Dependencies added and licences.
4. Confirmed fixes.
5. Remaining limitations.
6. Lint result.
7. TypeScript result.
8. Actual passing test count.
9. Production build result.
10. Actual exported file names, types, byte sizes and dimensions.
11. Screenshots of representative campaign designs.
12. Before-and-after evidence for proportion and layout fixes.
13. Evidence of successful saved asset loading.
14. Evidence of successful local image uploading.
15. Evidence of working recommendations.
16. Evidence of working filters.
17. Evidence of working foreground masking, if implemented.
18. Evidence of zero additional AI generation.
19. Documentation status.
20. Whether the code is ready to commit.
21. Whether the application is ready for production rehearsal.
22. Whether the application is ready for recording.
Do not push or deploy automatically.
Strict delivery priorities
P0 — Must complete
- Correct export dimensions.
- Preserve image proportions.
- Protect export readiness.
- Improve viewport and scrolling.
- Deliver three polished, genuinely distinct templates.
- Full-bleed photography.
- Format-specific layout.
- Improved typography.
- Basic professional image filters.
- Contextual recommendations.
- Neutral defaults for new uploads.
- Improved palette application.
- PNG export verification.
- Updated submission documents.
- Existing features continue working.
P1 — High-value differentiator
- Manual foreground polygon masking.
- Behind-subject typography.
- Transparent logo upload.
- Multiple editable image layers.
- Improved typography customization.
- Unsaved changes warning.
Prioritize a reliable Behind subject feature immediately after the core rendering and export fixes.
P2 — Defer
- Automatic AI segmentation.
- Generative background reconstruction.
- Video export.
- Persistent campaign documents.
- Team collaboration.
- External AI copywriting.
- Additional model providers.
- Advanced brush masking.
- Complex animation timelines.
- ZIP export.
Time management
Establish a working, tested checkpoint after the P0 rendering fixes.

Implement creative improvements incrementally.

Do not allow an incomplete advanced feature to destabilize the working Studio.

If the deadline becomes tight, finish the stable templates, filters, suggestions, export and documentation before continuing optional enhancements.

Start by inspecting the repository, then implement and test the changes. Do not stop after returning another plan.