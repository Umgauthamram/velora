MASTER PROMPT — VELORA FINAL RELEASE HARDENING
Phases 71–80 | Campaign Studio, creative quality, reliability and submission readiness
You are working on my existing application, Velora — Imagine in motion, built for the GoStudio.ai Product Engineering assignment.
Project information
Property	Value
Repository	https://github.com/Umgauthamram/velora.git
Local workspace	G:\projects\Velora
Production	https://veloradotai.vercel.app
Last independently reviewed commit	f892fa1
Current branch	main
Last known Git status	Nine commits ahead of origin/main
Previous test result	49 passing tests across seven files
Current date	19 December 2026
Assignment received	15 December 2026, 22:20 IST
Target	Finish development, verify, record and submit as soon as possible


Verify the actual Git state before starting. Do not assume the previous state is unchanged.

This is the final development round before recording.

The product is already functional. We have successfully implemented genuine fal Agent SDK image generation, private projects, image storage, creative skills, ticket accounting, spending controls and browser-local Campaign Studio editing.

An independent reviewer has now tested the latest local production build using the real saved fal photograph and discovered specific reproducible bugs.

Your responsibility is to fix these bugs, complete missing requirements, improve visual output quality, update documentation and provide evidence that the product is ready for recording.

Do not stop after an implementation plan. Inspect, implement, test, visually verify and provide a final evidence report.
0. Mandatory restrictions
These restrictions apply throughout every phase.
AI usage and spending
- Absolutely no new fal image generations.
- No image editing requests through fal.
- No video generation.
- No fal Agent response creation.
- No provider write probes.
- No unnecessary read-only provider probes.
- No requests to Gemini, OpenAI, NVIDIA, Hugging Face inference or other external AI services.
- No additional AI ticket consumption.
- No additional AI spending.
- Do not manipulate existing spending reservations.
- Do not reconcile unknown provider costs without genuine settlement evidence.
- Do not grant additional tickets for this rehearsal.
- Use existing saved assets and authorized local test images only.
The existing personal GoStudio fal key is private, usage-limited and expires on 25 December 2026.

Never expose, print, commit or send it anywhere.
Environment protection
- Do not modify .env.local.
- Do not modify Vercel environment variables.
- Do not expose environment secrets in terminal output.
- Keep .env.example at AI_DAILY_BUDGET_USD=0.00.
- Keep ALLOW_UNBOUNDED_AGENT_SPEND=false.
- For browser testing, use a temporary process-level zero-budget override.
- Ensure the temporary test server does not execute paid generation requests.
- Do not introduce new environment variables unless technically necessary.
Existing application protection
Preserve:
- Velora branding.
- Geometric V logo.
- Existing landing-page animations.
- Existing dark and light themes.
- Existing colour tokens.
- Authentication and Gmail OTP.
- Google OAuth.
- Existing session security.
- Studio generation workflow.
- Official fal Agent SDK integration.
- Existing approval workflow.
- Ticket and spending accounting.
- Private project storage.
- Admin controls.
- Creative Skills.
- Existing navigation.
- Existing working functionality.
Do not redesign the entire application.

Do not replace Konva or React Konva.

Do not introduce another editor framework.

Do not introduce native C++ dependencies.

Do not delete existing saved assets or projects.

Do not overwrite the original fal photograph.

Do not weaken type checking, authentication, authorization or existing tests.

Do not push to GitHub or deploy to Vercel automatically.

Preserve unrelated user modifications.
Phase 71 — Repository inspection and regression baseline
Before changing code, read:
- AGENTS.md
- Relevant installed Next.js documentation from node_modules/next/dist/docs/
- docs/memory/constraints.md
- docs/memory/current-state.md
- docs/memory/tasks.md
- Relevant architectural decisions
- docs/memory/rejected.md
- files/document/campaignstudio-notes.md
Follow the existing Veeshree project instructions.

Inspect the following files thoroughly:
Campaign Studio components
- components/campaign/CampaignCanvas.tsx
- components/campaign/CampaignWorkspace.tsx
- components/campaign/CampaignToolbar.tsx
- components/campaign/DepthTextPanel.tsx
- components/campaign/FiltersPanel.tsx
- components/campaign/PropertiesPanel.tsx
- components/campaign/LayerPanel.tsx
- components/campaign/SuggestionsPanel.tsx
- components/campaign/TemplatePicker.tsx
- components/campaign/FormatSelector.tsx
- components/campaign/ExportDialog.tsx
Campaign Studio utilities
- lib/campaign/types.ts
- lib/campaign/history.ts
- lib/campaign/mask.ts
- lib/campaign/templates.ts
- lib/campaign/image-fit.ts
- lib/campaign/filters.ts
- lib/campaign/typography.ts
- lib/campaign/recommendations.ts
- lib/campaign/palette.ts
- lib/campaign/asset-loader.ts
- lib/campaign/export.ts
Supporting implementation
- app/campaign/page.tsx
- app/api/campaign/assets/[id]/route.ts
- components/layout/AppShell.tsx
- Existing theme styles.
- tests/campaign.test.ts
- README.md
- docs/one-page-writeup.md
Inspect whether a previous local server is already running on port 3000.

Do not terminate unrelated processes.

Run and record the baseline:
- git status -sb
- git log -12 --oneline
- git diff --check
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
Review the existing untracked files/document/campaignstudiov2.md. Do not automatically commit development prompts or private working notes that are unnecessary for the submission.
Existing successful behaviour to preserve
The independent reviewer confirmed that the previous export-size issue has been fixed.
Format	Verified actual dimensions
Square	1080 × 1080
Portrait	1080 × 1350
Story	1080 × 1920
Landscape	1920 × 1080
LinkedIn	1200 × 627


These resolutions must remain exact.

The reviewer also confirmed:
- Saved private fal photograph loads successfully.
- Original project remains accessible.
- Local PNG upload works.
- Image filters visibly affect artwork.
- Monochrome export works.
- Cinematic export works.
- Multiple templates render.
- Five PNG files were successfully downloaded.
- Editor handles and safe-area guides are excluded from exports.
Do not regress these capabilities.
Phase 72 — Fix Depth Text interaction and masking
Priority: Critical

Depth Text is intended to be the signature visual feature of Velora's Campaign Studio.

It must work reliably before recording.
72.1 Reproduce the confirmed bug
Use the existing project named Live SDK proof containing the original perfume bottle photograph.

Perform:
1. Open Campaign Studio.
2. Choose the saved perfume photograph.
3. Select Luxury Editorial.
4. Apply Cinematic.
5. Move the NOIR masthead over the bottle cap.
6. Select Photo.
7. Select Paint subject.
8. Paint a vertical stroke across the cap.
The independently observed behaviour:
- The typography moves while the user paints.
- The brush simultaneously creates a foreground mask.
- Undo reverses the typography movement but leaves the mask.
- A circular white patch appears above the cap.
- The mask can unintentionally hide almost the entire O in NOIR.
Fix the root causes.
72.2 Exclusive masking interaction mode
When foreground painting is enabled:
- Disable ordinary layer dragging.
- Disable layer resizing.
- Disable layer rotation.
- Disable ordinary layer selection.
- Disable unrelated canvas transformations.
- Prevent pointer events from dragging underlying text.
- Prevent keyboard shortcuts from accidentally modifying selected design elements.
- Hide unnecessary selection handles.
- Keep viewport zoom available through deliberate controls.
- Route brush interaction exclusively to the masking tool.
When painting ends, restore normal editing behaviour.

Ensure that entering and leaving mask mode does not modify the existing artwork.

Support pointer cancellation, leaving the canvas, mouse release outside the canvas and interrupted strokes.

Support mouse and touch painting through consistent pointer handling where supported.

Do not commit the same stroke twice.
72.3 Brush cursor and live preview
The user must be able to see the actual brush area before painting.

Implement:
- Circular brush outline.
- Accurate brush radius at the current zoom.
- Cursor position matching canvas coordinates.
- Clear distinction between Reveal and Erase.
- Live stroke preview during dragging.
- Small precise brush sizes for bottle caps and narrow edges.
- Keyboard Escape to leave painting mode.
- Reset mask with appropriate confirmation.
Use a reasonable brush-size range, including approximately 0.5%–15% of the source's shorter dimension or an equivalent properly scaled pixel range.

The current default brush can be too large for precise work.

Provide discreet instruction text:
Paint over the subject to place selected text behind it.

Keep the existing UI styling.
72.4 Correct foreground compositing
The existing implementation renders a masked copy of the filtered photograph above other canvas elements.

This can expose brighter source pixels around the subject because the original photograph also has gradients, overlays and vignette effects.

The previous Square PNG contains a visible white semicircle above the bottle cap.

Resolve this properly.
Preferred approach
Apply the foreground mask to the intended typography group so the masked portions of the text become transparent while the original graded photograph remains unchanged.

The conceptual rendering order should be:
1. Original photograph.
2. Image filters and grading.
3. Photograph-related overlays and vignette.
4. Typography affected by the foreground mask.
5. Other foreground text, logos and design elements.
Keep the masking operation isolated to its intended group or offscreen surface.

Do not accidentally erase the underlying photograph or unrelated design elements.

An alternative implementation is acceptable if it produces equivalent compositing and preserves all underlying pixels consistently.
Critical visual requirements
- No bright halo around the subject.
- No dark halo.
- No visible circular patches.
- No doubled image.
- No difference in brightness between masked and unmasked photograph pixels.
- No visible seams caused by overlays.
- No unnecessary changes to unrelated design elements.
- No mask outline in exported artwork.
A mask stroke over an area containing no affected typography should leave the photograph visually unchanged.

Add a regression test or browser pixel comparison proving this behaviour.
72.5 Per-layer depth control
Allow individual text layers to participate in Depth Text.

For supported text layers, provide an option equivalent to:
- In front of subject
- Behind subject
Only the selected behind-subject text should be occluded.

A supporting line, footer or CTA should remain visible unless the user intentionally enables depth masking for it.

Do not mask every layer globally.
72.6 Proper mask coordinate handling
Store mask strokes in normalized source-image coordinates.

Account for:
- Source image natural dimensions.
- Image crop.
- Fit and Fill mode.
- Image position.
- Image zoom.
- Horizontal flip.
- Rotation.
- Canvas zoom.
- Format changes.
- Template changes.
Use the appropriate inverse coordinate transformation from canvas pointer position to source-image coordinates.

Keep the mask attached to the original photograph.

Do not silently clamp brush points from unrelated canvas regions to the image boundary in a way that produces unintended strokes.

When the selected source image changes, discard the previous image's mask after any necessary unsaved-change confirmation.
72.7 Mask history
The current maskStrokes state is separate from the document history.

Integrate mask operations into the campaign history model or an equivalent coordinated undo system.

Support:
- Undo last Reveal stroke.
- Redo last Reveal stroke.
- Undo Erase.
- Undo Clear mask.
- Redo Clear mask.
- Correct history ordering between text movement, filters and mask changes.
- Reset mask when resetting the composition.
- No previous mask leaking into a newly selected photograph.
Store vector stroke data in history.

Do not store full-resolution canvas bitmaps per history operation.

Record a single completed brush stroke as one history operation.
72.8 Depth Text acceptance criteria
Do not mark Phase 72 complete until:
- Painting does not move text.
- Painting does not move the photograph.
- The brush cursor matches its applied area.
- Undo and redo affect the correct operation.
- Mask edges have no visible brightness artifact.
- The mask stays aligned during format switching.
- The mask stays aligned when the photograph is moved or cropped.
- Exported artwork matches the preview.
- A normal new image does not inherit the previous mask.
Phase 73 — Fix text clipping and typography
Priority: Critical
73.1 Reproduce the confirmed clipping issue
Use the campaign headline:
Introducing Luxury perfume.

Switch to Bold Typography and Portrait.

The previous exported artwork displayed:
INTRODUCING LUXURY

The word "perfume" was missing.

Minimal Product also truncated the same headline.

Fix this across every template and format.
73.2 Introduce reliable text measurement
Implement reusable text-fitting utilities that consider:
- Actual selected font.
- Loaded font availability.
- Font weight.
- Font style.
- Letter spacing.
- Line height.
- Text transformation.
- Text box width.
- Text box height.
- Available composition space.
- Word wrapping.
- Explicit line breaks.
Measure text using rendering behaviour consistent with Konva.

Do not rely exclusively on character counts.

Ensure fonts are ready before final measurement and export.
73.3 Automatic fitting strategy
Apply adjustments in a predictable sequence:
1. Measure at the intended font size.
2. Wrap naturally where allowed.
3. Expand the available text box within template limits.
4. Reposition dependent supporting text and CTA elements.
5. Reduce font size within appropriate minimum bounds.
6. If the complete content still cannot fit, display a clear warning with a resolution action.
Never silently discard words.

Never replace a user's actual headline with shortened copy without their confirmation.

Avoid unreadably small font sizes.

Provide an optional Fit text action for manually resized text boxes.
73.4 Prevent collisions
Review template bounding boxes and actual rendered content.

Independent inspection identified potentially overlapping text bounds in:
- Luxury Editorial — LinkedIn.
- Bold Typography — Square.
- Bold Typography — Portrait.
- Bold Typography — Story.
- Minimal Product — multiple formats.
Check the actual visible results.

Use responsive placement rules and minimum gaps.

Avoid accidental overlaps between:
- Headline and supporting line.
- Supporting line and CTA.
- Masthead and tagline.
- Product and small labels.
- Footer and artwork boundaries.
Intentional typography overlap is allowed for deliberate depth compositions.
73.5 Improve typography variety
The existing implementation mainly uses system font stacks.

If compatible with the existing project and deadline, include up to three properly licensed campaign fonts:
- Bodoni Moda or Cormorant Garamond.
- Anton or Bebas Neue.
- Space Grotesk or another suitable contemporary sans-serif.
Use appropriate licensed font assets.

Self-host them or use compatible local font packages.

Do not introduce runtime remote font requests.

Preserve font license notices.

Keep the application interface's existing typography unchanged.

Typography should affect campaign artwork only.

Prioritize fitting and reliable export over adding new fonts.
73.6 Typography test cases
Verify across all templates and formats:
- NOIR
- Maison de Lumière
- Introducing Luxury perfume.
- Discover the new fragrance collection.
- Designed for the moments you remember.
- A new generation of everyday essentials.
- Short headlines.
- Multiline headlines.
- Long product names.
- Long words without spaces.
Inspect actual exported artwork.
Phase 74 — Preserve user edits across template and format changes
Priority: Critical

The current reflow implementation rebuilds documents using template definitions.

Independent testing confirmed:
- A custom added shape disappears after switching formats.
- A locked headline becomes unlocked.
- Manually positioned NOIR typography returns to its default location.
- Mask coordinates can become misaligned.
These are user-work-loss issues.
74.1 Separate content, styling and layout
Improve the current document model without unnecessarily rewriting the entire editor.

Distinguish between:
- Template-owned elements.
- User-created elements.
- Template default values.
- User-modified values.
- Content properties.
- Visual style properties.
- Geometry properties.
- Source-image properties.
Use stable identifiers for standard elements.

Avoid finding the first arbitrary supporting-text element and overwriting every element of the same type.
74.2 Preserve manually created elements
When switching formats, preserve:
- Additional text.
- Shapes.
- Overlays.
- Uploaded logos.
- Additional supported image layers.
- Custom colours.
- Font family.
- Font weight.
- Font size where appropriate.
- Opacity.
- Rotation.
- Visibility.
- Locked state.
- Layer order.
- Filters.
- Foreground masks.
- Crop and focal position.
- User-adjusted placement.
Use normalized positioning, anchors and proportional constraints.

Adapt custom elements into the target composition without unnecessarily distorting them.
74.3 Preserve manual positioning
For automatically positioned elements, apply template format-specific rules.

For manually repositioned elements, preserve their placement intent.

For example, if the user moves the brand name over the bottle cap in Square format, switching to Story should maintain its meaningful relationship to the photograph wherever possible.

Keep user changes inside safe bounds.

If a template cannot accommodate a particular custom element, preserve it in the layer list and provide a clear resolution instead of silently deleting it.
74.4 Switching templates
A template change may intentionally alter the composition.

Preserve campaign content and independent custom layers.

Protect user modifications through:
- Undoable template switching.
- Confirmation when destructive replacement would occur.
- Clear distinction between applying a layout and resetting all artwork.
74.5 Locked layers
Enforce locks consistently through:
- Dragging.
- Resizing.
- Rotation.
- Keyboard movement.
- Delete.
- Property editing.
- Mask operations where applicable.
- Bulk suggestions.
- Palette application.
- Template transitions.
A locked layer must not silently become unlocked.
74.6 Unsaved changes protection
Implement dirty-state tracking.

Warn users before discarding modified artwork through:
- Change image.
- Reset.
- Leaving Campaign Studio.
- Changing to an incompatible template.
- Refreshing or closing the tab where browser APIs permit.
Do not repeatedly interrupt unmodified sessions.

Provide suitable actions:
- Continue editing.
- Discard changes.
- Export first, if practical.
Clearly communicate that editable campaigns are temporary unless persistence has genuinely been implemented.

Do not add campaign database persistence in this round.
Phase 75 — Completely fix content suggestions
Priority: Critical

The existing recommendation engine is still heavily tied to the perfume demonstration.
75.1 Reproduce the confirmed bug
Set the product to:
running shoes

The previous result was:
Your signature. Your scent.

Discover running shoes, crafted for Young professionals.

Then switch from Copy to Photo and back to Copy.

The product field resets to Luxury perfume.

Resolve both problems.
75.2 Remove hardcoded campaign identity
Do not initialize arbitrary uploads with:
- NOIR.
- Luxury perfume.
- Young professionals.
- Fragrance copy.
- Perfume-specific calls to action.
Remove perfume-specific fallback content from ordinary users' new campaign documents and recommendation sessions.

Use neutral editable examples or placeholders when information is missing.

For example:
- Brand name.
- Product name.
- Your headline.
- Supporting description.
When an existing generated image has an authorized original prompt, optionally suggest relevant campaign context using local keyword matching.

Do not expose unrelated conversation information.

Do not claim image recognition.

For local uploads without contextual metadata, ask the user for the product name and category.

Image colours may inform visual recommendations, but they cannot reliably identify the product.
75.3 Preserve campaign context
Move persistent campaign brief state to a parent workspace or equivalent stable state.

Preserve:
- Brand.
- Product.
- Category.
- Audience.
- Tone.
- Objective.
- Platform.
- Selected suggestion.
- User-edited campaign copy.
Switching among Design, Photo, Copy and Layers must not reset the campaign brief.

Switching formats must not reset the brief.

Changing the source photograph should intentionally initialize an appropriate new context.
75.4 Add campaign input controls
Maintain the current compact UI.

Support:
Input	Behaviour
Brand name	Editable
Product name	Editable
Category	Selectable
Audience	Editable
Goal	Selectable
Tone	Selectable
Platform	Selectable
Format	Derived from current canvas, with appropriate mapping


Allow advanced fields to collapse if necessary.
75.5 Category-aware local recommendation engine
Continue using deterministic local recommendations.

No external model calls.

Support at least:
1. Fragrance.
2. Beauty and skincare.
3. Fashion.
4. Footwear.
5. Electronics.
6. Audio and headphones.
7. Food and beverage.
8. Home and furniture.
9. Fitness and sports.
10. General products.
Use a shared content model with category-specific vocabulary, tone alternatives, campaign objectives and publishing context.

Avoid returning fragrance recommendations for unrelated products.

Provide sensible generic fallback content.
Example recommendations
Category	Example headline
Fragrance	Your signature. Your scent.
Footwear	Move your way.
Headphones	Find your sound.
Coffee	Start with a better morning.
Skincare	A moment for your skin.
Furniture	Make room for living.
Watches	Your time. Your rhythm.
Fashion	Wear what feels like you.
Electronics	Designed around you.
General	Discover something new.


Use these as creative references, not the entire recommendation library.
75.6 Meaningfully different alternatives
Provide at least three genuinely different alternatives for common category and objective combinations.

For example, for premium fragrance:

Editorial
- Headline — A presence that stays.
- Supporting copy — Discover a fragrance of your own.
- CTA — Explore the collection.
Minimal
- Headline — Quietly unforgettable.
- Supporting copy — Meet NOIR.
- CTA — Discover.
Bold
- Headline — MAKE AN IMPRESSION.
- Supporting copy — Find your signature fragrance.
- CTA — Explore NOIR.
For footwear, use movement and personal expression.

For headphones, use listening and sound.

For coffee, use morning rituals and taste.

Avoid simply replacing the product name in an identical sentence.
75.7 Platform-specific recommendations
Provide distinct guidance for:
Instagram Story
- Short headline.
- Compact supporting content.
- Short CTA.
- Link-sticker placement suggestion.
- Vertical composition recommendation.
Instagram Square
- Balanced headline.
- Social caption.
- Relevant hashtags.
- Product-centred composition.
Instagram Portrait
- Larger photographic emphasis.
- Short supporting copy.
- A slightly longer publishing caption.
Website Hero
- Clear headline.
- One supporting sentence.
- Short actionable CTA.
- Suitable split-layout recommendation.
LinkedIn
- Professional wording.
- Concise descriptive copy.
- Limited hashtags.
- Appropriate business-oriented layout.
Poster
- Strong typography.
- Minimal supporting copy.
- No irrelevant hashtags or social calls to action.
75.8 Recommendation actions
Implement working controls for:
- Another suggestion.
- Apply all copy.
- Apply headline.
- Apply supporting text.
- Apply CTA.
- Copy caption.
- Copy hashtags.
- Preview full caption.
- Recommended template.
- Recommended photo filter.
- Suggested publishing use.
- Suggested positioning.
Display the recommended template and photo treatment clearly.

If applying recommended artwork would replace manual changes, ask for confirmation.

Keep the controls compact and consistent with the current interface.

Avoid unnecessary sections or large explanatory paragraphs.
Recommended panel structure
COPY SUGGESTIONS                 Rule-based

Brand              Product
[ NOIR           ] [ Perfume             ]

Category           Audience
[ Fragrance      ] [ Modern consumers    ]

Goal               Tone
[ Product launch ] [ Premium             ]

Platform
[ Instagram                             ]

[ Editorial ] [ Minimal ] [ Bold ]

A presence that stays.
Discover a fragrance of your own.

[ Apply to canvas ]   [ Another ]

Caption
[ Preview caption ]   [ Copy ]

Creative direction
Luxury Editorial · Warm Ivory

[ Apply design ]
75.9 Content quality and honesty
Correct awkward capitalization.

Avoid output such as:
- Introducing Luxury perfume.
- Crafted for Young professionals.
Use natural sentence casing.

Preserve meaningful capitalization for proper product and brand names.

Do not fabricate:
- Discounts.
- Limited availability.
- Stock status.
- Product specifications.
- Customer reviews.
- Scientific evidence.
- Health benefits.
- Environmental claims.
- Awards.
Only use factual marketing claims when supplied by the user.

Clearly label rule-based recommendations.
75.10 Clipboard reliability
Currently, the success notification can appear before clipboard writing completes.

Await clipboard completion.

Show success only after confirmed success.

If clipboard access fails:
- Show an appropriate error.
- Display selectable caption text.
- Allow manual copying.
Applying recommendations must remain undoable and must respect locked and custom layers.
Phase 76 — Improve design quality and editor usability
Preserve the existing Velora UI/UX.

No major redesign.
76.1 Luxury Editorial
Retain the full-bleed photographic composition.

Improve:
- Masthead scale.
- Letter spacing.
- Contrast against bright photographs.
- Supporting text readability.
- Footer placement.
- Product and headline relationship.
- Depth Text positioning.
For the perfume demonstration, the subject should partially overlap typography without making the brand unreadable.

Avoid placing the entire O directly behind the bottle cap.

Prefer a sophisticated composition where one or two letters are partially hidden.

Do not hardcode the demonstration's image ID, mask coordinates or product placement.
76.2 Bold Typography
Improve:
- Text fitting.
- Headline wrapping.
- Relationship between colour block and product photograph.
- Distinctive display typography.
- CTA visibility.
The design should preserve all words even when the recommendation produces longer copy.
76.3 Modern Magazine
Prevent unnecessary cropping of the product.

Improve:
- Masthead placement.
- Product focal point.
- Editorial hierarchy.
- Headline contrast.
- Supporting content placement.
76.4 Minimal Product
Correct headline truncation and improve visual balance.

Keep the product visible and leave intentional breathing room.
76.5 Cinematic Campaign
Maintain the full-bleed photograph and dramatic colour treatment.

Avoid accidentally positioning tiny brand labels directly over the product cap.

Use purposeful contrast gradients.

Keep supporting copy legible.
76.6 Website Hero
Improve typography scale and hierarchy.

The previous Landscape export contained excessive unused space below the small text block.

Balance the horizontal composition.

Ensure the heading, description and CTA remain readable at common website preview sizes.
76.7 Story Fit and canvas viewport
The previous browser test confirmed that pressing Fit in Story mode did not show the complete artwork.

The editor continued displaying approximately 49% zoom and required substantial vertical scrolling.

Fix the root layout constraints.

Requirements:
- Canvas workspace uses available viewport height.
- Full artwork visible after selecting Fit.
- Independent sidebar scrolling.
- Toolbar accessible throughout editing.
- No unnecessary page overflow.
- ResizeObserver or equivalent responsive measurement.
- Correct resizing when application sidebar is collapsed.
- Recalculate dimensions on window resize.
- Account for padding, toolbar and header.
- Respect browser zoom and device pixel ratio.
- Preserve deliberate manual zoom until an explicit Fit action or necessary layout change.
Consolidate the multiple repeated viewport-fitting effects in CampaignWorkspace.tsx.

Ensure accurate Fit behaviour at:
- 1920 × 1080
- 1440 × 900
- 1366 × 768
- 1280 × 720
- 1179 × 810
- 1024 × 768
- 390 × 844
76.8 Light-theme sidebar contrast
An independent browser test confirmed that the light editor appeared beside an almost black sidebar with very dark navigation text.

Inspect:
- Sidebar surfaces.
- Navigation labels.
- Inactive icons.
- Hover states.
- Selected navigation items.
- Borders.
- Brand logo.
- Collapse controls.
Correct theme-token conflicts.

Preserve the existing premium dark-theme appearance.

Ensure text remains readable in both themes.
76.9 Colour palette behaviour
Verify that selecting a palette colour affects the intended selected element.

Support:
- Selected text fill.
- Selected shape fill.
- Selected CTA background.
- Selected overlay colour.
- Background selection.
- Copy HEX.
- Readable contrast.
- Undoable colour application.
Avoid modifying hidden or locked layers unintentionally.
Phase 77 — Image loading, export protection and reliability
77.1 Image readiness
The existing image loader primarily resolves successful image loading.

Implement clear resource states:
- Loading.
- Ready.
- Error.
- Unsupported.
- Retrying.
Track all visible required image resources.

Handle:
- Loading errors.
- Image decoding failures.
- Invalid or expired asset responses.
- Missing storage objects.
- Authentication expiry.
- Network interruptions.
- Resource changes during editing.
Provide a meaningful loading state instead of an unexplained coloured rectangle.

Provide Retry and Change image actions.
77.2 Export readiness
The editor must never export a missing photograph placeholder as a successful campaign.

Before export, confirm:
- A valid active document.
- All visible required images decoded.
- Required fonts loaded.
- Current filter processing completed.
- Mask processing completed.
- Current transformations committed.
- Canvas render ready.
- Positive integer output dimensions.
Disable export while required resources are unavailable.

Display appropriate short explanatory feedback.

Prevent duplicate export clicks.

Preserve artwork if export fails.

Do not show a successful export notification when image encoding fails.

Do not claim the browser completed saving a file if only the browser download request was initiated.
77.3 Preserve exact PNG dimensions
The current exact-dimension implementation works.

Do not reintroduce inverse-zoom rounding errors.

Preserve exact output at all five supported sizes.

Ensure:
- No visible handles.
- No selection rectangles.
- No mask editing boundaries.
- No cursor.
- No safe-area guides.
- No temporary filter UI.
- No missing fonts.
- No hidden layers.
- No artificial watermark.
Verify PNG encoding from the actual exported file.
77.4 Private asset access
Review the existing saved-image endpoint.

Ensure:
- Authenticated access.
- Asset ownership validation.
- Supported image MIME validation.
- Valid asset identifiers.
- Safe upstream storage access.
- Bounded byte size.
- Appropriate private caching.
- No arbitrary external URL fetching.
- No sensitive signed URL logging.
Do not expose additional image metadata to other users.

Preserve the existing private Upstash Blob workflow.
77.5 Performance
Review canvas performance.

Avoid rebuilding full-resolution filtered images on unrelated text edits.

Avoid rerendering expensive foreground mask canvases unnecessarily.

Avoid repeated complete image decoding.

Avoid repeated network downloads for the same asset where safely cacheable.

Ensure rapid sliders and dragging remain responsive.

Release unused object URLs, canvas buffers and image references safely.

Avoid revoking image resources referenced by active undo history.
Phase 78 — Meaningful automated regression tests
The existing 49 passing tests provide a useful baseline.

However, the current tests missed several browser-visible problems.

Add tests that exercise behaviour and reproduce the actual failures.
Required masking tests
- Painting does not drag a selected layer.
- Reveal stroke creation.
- Erase stroke creation.
- Undo and redo mask strokes.
- Clear and restore mask.
- Source-image coordinate normalization.
- Mask alignment after cropping.
- Mask alignment after flipping.
- Mask alignment across format changes.
- No mask leakage when changing source images.
- No brightness artifacts outside affected typography.
Required typography tests
- Complete headline preservation.
- Long headline wrapping.
- Text fitting at different font sizes.
- Multiline handling.
- Bold Typography regression.
- Minimal Product regression.
- No unintended clipping.
- Unsupported font fallback.
Required document integrity tests
- Custom shapes survive format changes.
- Additional text survives format changes.
- Locked layers remain locked.
- Hidden layers remain hidden.
- User colours survive compatible format changes.
- Manual positions remain meaningful.
- Filters and image settings survive format changes.
- User-created content survives bulk recommendation application.
- Undo restores previous composition.
Required recommendation tests
- Running shoes do not receive fragrance headlines.
- Coffee does not receive footwear headlines.
- Headphones receive appropriate recommendations.
- Generic products receive neutral recommendations.
- Empty brief contains no NOIR defaults.
- User-provided brand is preserved.
- Brief survives tab switching.
- Alternatives are distinct.
- Different platforms produce relevant output.
- Clipboard failures are handled.
- Unsupported marketing claims are omitted.
Required export and loading tests
- Missing images block export.
- Failed decoding blocks export.
- Loading completion enables export.
- Font readiness.
- Exact PNG dimensions.
- No guides or handles.
- Correct upload validation.
- Unauthorized asset access.
- Supported MIME types.
- Oversized file rejection.
Use existing test infrastructure where appropriate.

Use browser tests for visual rendering and canvas behaviour.

Do not treat a fabricated PNG header test as sufficient proof of actual export resolution.

Do not add superficial tests to inflate the test count.

Run the full verification suite after correcting failures:
- pnpm.cmd lint
- pnpm.cmd typecheck
- pnpm.cmd test
- pnpm.cmd build
- git diff --check
Record the exact results.
Phase 79 — Mandatory browser rehearsal and visual QA
Do not skip this phase merely because unit tests pass.

Use the local production build and a process-level zero-budget configuration.

Do not submit any generation prompts.

Use existing authenticated browser sessions wherever available.

If manual authentication is necessary, tell me exactly which local page to sign into. Never request my login credentials, OTP or API key.
Test 1 — Real saved photograph
1. Open the authenticated Campaign Studio.
2. Select Choose from projects.
3. Open Live SDK proof.
4. Load the original perfume bottle.
5. Verify the original image remains intact.
6. Verify palette extraction.
7. Apply Luxury Editorial.
8. Apply Warm Ivory or Cinematic.
9. Verify the photograph changes and typography colours remain independent.
Test 2 — Depth Text
1. Position the masthead across the bottle.
2. Enable Behind subject.
3. Select Paint subject.
4. Paint a precise foreground selection.
5. Confirm text coordinates remain unchanged while painting.
6. Confirm the photograph remains unchanged.
7. Erase part of the selection.
8. Undo.
9. Redo.
10. Complete masking.
11. Move the typography horizontally.
12. Confirm the effect follows the subject correctly.
13. Export the artwork.
14. Inspect for white halos, dark seams or duplicated image areas.
The intended result should resemble premium perfume advertising with intentional partial typography overlap.
Test 3 — Suggestions
Use at least these campaign briefs:
Campaign A
- Brand: NOIR
- Product: Eau de parfum
- Category: Fragrance
- Audience: Modern professionals
- Tone: Premium
- Platform: Instagram
Campaign B
- Brand: STRIDE
- Product: Running shoes
- Category: Footwear
- Audience: Everyday runners
- Tone: Bold
- Platform: Instagram Story
Campaign C
- Brand: ECHO
- Product: Wireless headphones
- Category: Audio
- Audience: Music enthusiasts
- Tone: Minimal
- Platform: Website Hero
Verify:
- Different categories receive different contextual content.
- No perfume-specific recommendation for unrelated categories.
- Changing tabs retains the brief.
- Applying individual text elements works.
- Applying all copy works.
- Caption preview works.
- Clipboard results are accurate.
- A failed clipboard operation is handled gracefully.
Test 4 — Format preservation
Create a campaign containing:
- Edited brand.
- Custom headline.
- Changed colour.
- Filter.
- Manual foreground mask.
- Additional text.
- Additional shape.
- Locked layer.
- Hidden layer.
Switch through:

Square → Portrait → Story → Landscape → LinkedIn → Square.

Confirm each important edit survives.

Where composition constraints require adaptation, verify that the adjustment remains sensible.

Do not silently remove a custom element.
Test 5 — Template quality
Inspect all six existing templates:
- Luxury Editorial.
- Bold Typography.
- Modern Magazine.
- Minimal Product.
- Cinematic Campaign.
- Website Hero.
Check that all templates render correctly across the five supported formats.

At minimum, export one visually representative design for each format.

Specifically reproduce the previous clipping cases with:
Introducing Luxury perfume.

Verify the complete headline is visible.
Test 6 — Actual exported PNG files
Download the actual files and inspect their dimensions.
Export	Required dimensions
Square	1080 × 1080
Portrait	1080 × 1350
Story	1080 × 1920
Landscape	1920 × 1080
LinkedIn	1200 × 627


Verify at several preview zoom levels, including non-integer percentages such as 49% and 53%.

Record:
- Filename.
- Actual MIME type.
- Actual pixel width.
- Actual pixel height.
- File size.
- Whether the file opens.
- Whether the original photograph is visible.
- Whether the applied filter appears.
- Whether typography is complete.
- Whether mask edges are clean.
- Whether guides are absent.
Save test exports outside the repository.

Do not overwrite the prior reference exports.
Test 7 — Fresh local uploads
Test with authorized local files where available:
- PNG.
- JPEG.
- WebP.
- Transparent PNG.
- Portrait photo.
- Landscape photo.
- Square image.
- Invalid file.
- Oversized file.
Verify that new uploads have a neutral starting brief.

Confirm the original image proportions are preserved.

Confirm previous masks disappear when starting a new campaign.
Test 8 — Interface and responsiveness
Verify:
- Dark theme.
- Light theme.
- Sidebar contrast.
- Sidebar collapse.
- Story Fit.
- Editor toolbar.
- Independent properties-panel scrolling.
- No horizontal overflow.
- Mobile layout.
- Undo and redo.
- Keyboard shortcuts.
- Unsaved changes warning.
- Change image warning.
- Export failure handling.
Test 9 — Spending protection
Verify through available browser network inspection, code inspection and appropriate read-only evidence:
- No new POST /api/generations.
- No provider calls from Campaign Studio.
- No Agent creation requests.
- No AI tickets consumed by Campaign Studio.
- No AI-related billing caused by campaign editing.
- No third-party inference services receiving uploaded images.
Clearly distinguish confirmed network observations from conclusions based on code inspection.

Do not trigger a paid generation to verify these protections.
Phase 80 — Documentation and final submission handoff
This phase is mandatory.

The previous implementation updated internal implementation notes but did not fully update the main submission documents.

Update the actual reviewer-facing files.
80.1 README.md
Include:
- Product name and concise purpose.
- Live deployment URL.
- Clearly stated Version 1.
- Clearly ordered Version 2.
- Genuine fal Agent SDK integration.
- Campaign Studio functionality.
- Available creative skills.
- Editing and export instructions.
- Authentication instructions.
- Local installation.
- Required environment variable names.
- Local run commands.
- Database setup.
- Testing commands.
- Updated actual test count.
- Architecture overview.
- Known limitations.
- Reviewer instructions.
- Appropriate dependency and font licensing information.
Replace all Windows-specific links such as:

file:///g:/projects/Velora/...

Use relative repository links that work on GitHub.

Do not expose local private file paths unnecessarily.
Reviewer walkthrough
Explain how a reviewer can:
1. Sign in using Google or email OTP.
2. Open Campaign Studio.
3. Upload their own photograph.
4. Choose an appropriate design.
5. Apply photo grading.
6. Customize typography.
7. Use manual Depth Text.
8. Explore contextual copy recommendations.
9. Switch publishing formats.
10. Export the finished artwork.
Clearly explain that these campaign editing features work without AI generation credits.

The original real fal photograph belongs to a private user project. Do not imply that every newly registered reviewer can see that private asset.
80.2 Real fal verification information
Preserve the successful historical test accurately.
- Official @fal-ai/client@1.11.0-alpha.4 Agent SDK.
- Genuine local Studio text-to-image generation.
- Approved model fal-ai/flux/schnell.
- Explicit owner approval.
- Estimated cost $0.003.
- Genuine PNG output.
- One image ticket consumed.
- Completed-result refresh verified.
- Private project saving verified.
- Private asset reopening verified.
- Download verified.
- Hosted project thumbnail verified.
- Final provider charge remained pending at the time of the test.
- $0.25 represented the local daily application test budget.
- $0.10 represented the pending reservation for that specific job.
Do not claim $0.003 was the confirmed final charge.

Clearly distinguish:
- Genuine fal Agent SDK image generation tested locally.
- Hosted zero-budget Demo mode.
- Browser-local Campaign Studio editing.
- Deterministic campaign suggestions.
- Manual foreground masking.
- Unverified live Agent image editing.
- Deferred video generation.
Do not perform any new paid test.
80.3 One-page engineering write-up
Update docs/one-page-writeup.md.

Keep it genuinely concise enough to fit approximately one page.

Lead with Version 1 and ordered Version 2.

Cover:
- User problems.
- Why we prioritized conversational image generation.
- Why the approval and recovery flow matters.
- Why private projects matter.
- Why Campaign Studio was added.
- How one image becomes multiple publishing assets.
- Why editing is processed locally.
- What was learned from building the Agent SDK recovery workflow.
- The trade-off between manual foreground masking and automatic segmentation.
- What was intentionally deferred.
Explain the product in simple professional language.

Avoid exaggerated marketing claims or unnecessary technical jargon.
Suggested product explanation
Velora helps creators move from an initial idea to usable campaign artwork. The fal Agent SDK handles conversational generation. Campaign Studio allows creators to refine the resulting photograph, customize typography, apply visual treatments and prepare multiple publishing formats locally. This reduces the need to regenerate an image for routine design changes.
Ordered V2 suggestions
1. Verified live reference-based image editing.
2. Automatic foreground segmentation and improved subject isolation.
3. Video generation and motion campaigns.
4. Persistent editable campaign documents.
5. Expanded browser automation and performance testing.
For each item, explain the user benefit.

Only include capabilities that genuinely remain deferred.
80.4 Internal memory and handoff
Update:
- docs/memory/current-state.md
- docs/memory/tasks.md
- Relevant Campaign Studio implementation notes.
Remove obsolete statements claiming the supplied fal key failed Agent authentication.

Record the successful prior local generation and its actual limitations.

Record the fixes completed in Phases 71–80.

Do not mark an unperformed verification as complete.

Keep secrets, sensitive provider IDs, private account details and personal prompts out of project memory.
80.5 Final Git and security review
Verify:
- .env.local remains ignored.
- No secrets entered tracked files.
- .env.example remains safe.
- No generated test artwork is accidentally tracked.
- No production credentials are in client code.
- No unrelated user changes are overwritten.
- No private screenshots appear in the repository.
- No unresolved merge markers.
- No unnecessary local development instructions are included in reviewer-facing documents.
Review the complete changed-file list.

Do not automatically stage unrelated files.

Create sensible local commits for completed changes if consistent with the current project workflow.

Do not push or deploy until explicit approval.
Required final evidence report
Return a structured response containing the following sections.
1. Git status
- Initial commit.
- Final commit or working-tree state.
- Branch.
- Commits ahead of origin/main.
- Changed files.
- Untracked files.
2. Independently reported issue resolution
Use this table.
Issue	Previous behaviour	Fix	Verification	Status
Mask dragging	Text moved while painting			
Mask history	Undo ignored mask strokes			
Mask seams	White patch above bottle			
Format switching	Custom layer disappeared			
Layer locking	Lock reset during reflow			
Typography	Final word disappeared			
Recommendations	Shoes received perfume copy			
Context retention	Brief reset between tabs			
Story Fit	Artwork exceeded viewport			
Sidebar contrast	Dark text on dark surface			
Export readiness	Placeholder could be exported			
Documentation	Submission docs outdated			


3. Automated test results
Include exact output or sanitized summaries for:
- Lint.
- Typecheck.
- Tests.
- Production build.
- Git diff check.
4. Browser verification
Report actual observed results for:
- Saved fal photograph.
- Local upload.
- Filters.
- Depth Text.
- Mask undo and redo.
- Typography clipping.
- Recommendations.
- Format switching.
- Custom layer preservation.
- Image loading failures.
- Dark and light themes.
5. Actual PNG verification
Format	Expected dimensions	Downloaded dimensions	File size	Visual verification
Square	1080 × 1080			
Portrait	1080 × 1350			
Story	1080 × 1920			
Landscape	1920 × 1080			
LinkedIn	1200 × 627			


Provide file paths to actual exports where available.
6. Visual evidence
Provide:
- Luxury Editorial with Depth Text.
- Before and after masking.
- Bold Typography with complete headline.
- Story layout.
- Website Hero.
- Non-perfume suggestion example.
- Actual exported artwork.
Keep these review artifacts outside the repository.
7. Remaining limitations
Clearly separate:
- Implemented.
- Unit-tested.
- Browser-tested.
- Visually verified.
- Unverified.
- Deferred.
Do not claim complete verification using only successful compilation.
8. Release verdict
Provide explicit answers:
- Is the code safe to commit?
- Is the code safe to push?
- Is it ready for Vercel deployment?
- Is Campaign Studio ready for recording?
- Is any owner action necessary?
- What remains unresolved?
Final priority and time management
The deadline is close.

Use the following priority order.
P0 — Complete before recording
1. Prevent dragging while painting.
2. Correct foreground mask seams and history.
3. Preserve user-created elements across format changes.
4. Fix headline clipping.
5. Remove hardcoded perfume defaults.
6. Preserve the campaign brief between tabs.
7. Add category-aware recommendations.
8. Protect image loading and export readiness.
9. Fix Story Fit.
10. Fix sidebar contrast.
11. Verify all five actual PNG exports.
12. Update README and one-page write-up.
P1 — Complete after P0 if stable
- Additional licensed typography.
- Individual recommendation actions.
- Enhanced mask edge controls.
- Improved focal-position controls.
- Improved caption preview.
- Additional editor usability polish.
- Logo upload if straightforward.
P2 — Do not implement during this round
- New AI providers.
- Automatic AI segmentation.
- Generative background reconstruction.
- Video generation.
- Motion advertisements.
- Collaboration.
- Campaign persistence architecture.
- ZIP exports.
- Additional template families.
- Payment systems.
- Major UI redesign.
Do not expand the project scope beyond these instructions.

Focus on functional correctness, product quality, reliable editing and visually impressive output.

Work through the phases, verify the actual application and return the evidence report.

If a browser sign-in or another genuine owner-only step is required, tell me precisely what I need to do and continue all independent work while waiting.