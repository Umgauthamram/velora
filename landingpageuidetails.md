PROJECT — VELORA
You are a senior creative frontend engineer, award-winning interactive web designer, motion designer and WebGL specialist.

Design and implement a premium, cinematic, responsive landing page for Velora, an AI-powered creative workspace that allows users to generate images, edit existing media, create videos and organise creative projects through natural conversation.

The website should demonstrate exceptional visual design, typography, motion engineering, interaction design and product clarity.

The primary visual reference is:

https://auros.global/

Study the reference website and the attached design-system specifications carefully before implementation. If browser access is available, inspect its desktop and mobile layouts, hero animation, particle rendering, typography, scroll transitions, button interactions and section composition.

Use the supplied design tokens as the primary visual reference.

Build an original implementation for Velora using the same overall design principles, visual atmosphere, motion quality and spatial composition.

Do not download or copy proprietary source code, logos or assets from the reference website.
1. Brand identity
Product name

Velora

Tagline

Imagine in motion.

Primary description

Create images and videos, refine every detail, and keep your ideas together in one creative workspace.

Product positioning

Velora is a conversational AI creative studio that helps people transform ideas into visual content.

Users can:
- Generate images from natural language.
- Generate videos from text and images.
- Edit uploaded photographs.
- Refine earlier generations.
- Compare original and edited results.
- Apply reusable creative skills.
- Animate existing images.
- Save creative assets into projects.
- Continue previous conversations.
The product should feel sophisticated, intelligent, calm, precise and creatively inspiring.

Avoid generic AI SaaS aesthetics.
2. Overall visual direction
Create an immersive deep-teal digital environment inspired by:
- Bioluminescent underwater particles.
- Cinematic creative studios.
- Floating generative sculptures.
- Precise digital instruments.
- Editorial typography.
- Subtle interactive depth.
- Fluid movement.
- Premium creative software.
The experience should feel like entering a living creative environment.

The website must remain easy to understand, even for a first-time visitor.
Strict visual requirements
- Dark teal atmospheric background.
- Large, medium-weight geometric typography.
- Minimal navigation.
- Meaningful negative space.
- Carefully composed asymmetrical sections.
- High-quality procedural particle animation.
- Subtle interactive transitions.
- Clean geometric illustrations.
- Thin line icons.
- Large cinematic media.
- Consistent visual hierarchy.
- Short, meaningful paragraphs.
- No unnecessary decorative elements.
- No emojis.
Avoid:
- Generic purple AI gradients.
- Excessive neon effects.
- Black and purple backgrounds.
- Excessive glassmorphism.
- Artificial glowing cards.
- Large drop shadows.
- Rainbow gradients.
- Excessive rounded corners.
- Floating random UI elements.
- Fake statistics.
- Fake testimonials.
- Unnecessary pricing sections.
- Repetitive three-column feature grids.
- Excessive animation that interrupts reading.
3. Colour system
Use the supplied Auros-inspired colour system.
Main colours
Token	Value	Purpose
Liquid Abyss	#012624	Main background
Liquid Deep	#011D1C	Recessed sections and footer
Liquid Kelp	#003734	Elevated surfaces and cards
Liquid Mist	#EDFFFE	Emphasised text
Platinum	#FFFFFF	Headings and active navigation
Silver Mist	#BBC7C6	Body text and descriptions
Ash	#F2F2F2	Secondary neutral text
Slate Deep	#707777	Subtle inactive decoration
Tiffany Blue	#00B0AB	Velora brand mark
Ming	#115E6E	Secondary brand shade
Dancing Cloud	#F0EEE9	Warm neutral highlights


Primary gradient
Use a horizontal bioluminescent gradient:
- Start — #00827C
- End — #CBFFFC
Aurora gradient
Use the reference gradient selectively for signature CTA interactions.
- 0% — #CBFFFC
- 26.25% — #EDFFFE
- 47.57% — #FFFDFA
- 88.96% — #FAD1FF
The soft pink endpoint is permitted only as a restrained reference-inspired lighting detail. Keep Velora's established teal identity dominant. If strict teal-only branding is required, replace the final endpoint with Dancing Cloud.

Never apply these gradients across entire backgrounds, cards or large paragraphs.

Create depth through small changes in teal surface colours.
4. Typography system
Use Matter font if a properly licensed local font is available.

Otherwise, use a visually similar geometric grotesk font such as Geist Sans, DM Sans or Inter.

Use a consistent font family throughout the application.
Typography scale
Element	Desktop	Mobile	Weight
Kinetic display text	140–240px	64–96px	500
Hero heading	86–96px	48–60px	500
Section heading	56–61px	36–44px	500
Feature heading	32–36px	24–28px	500
Subheading	24px	20px	500
Body	16–18px	16px	400
Navigation	12–14px	14px	400
Labels	10–12px	10–12px	500


Typography rules
- Use approximately -0.04em tracking on large headings.
- Use approximately -0.046em tracking on oversized kinetic typography.
- Use 1.0–1.05 heading line height.
- Use 1.4–1.6 body line height.
- Use uppercase labels with 0.08–0.15em tracking.
- Avoid bold weights above 500 for display typography.
- Keep paragraphs within comfortable reading widths.
- Use fluid typography across screen sizes.
- Prevent awkward single-word wrapping and clipped descenders.
5. Layout and spacing
Use a four-pixel spacing system.
Layout measurements
Element	Measurement
Maximum content width	1440px
Desktop horizontal padding	64–80px
Tablet horizontal padding	40px
Mobile horizontal padding	20–24px
Navigation height	80px
Large section spacing	120–160px
Standard section spacing	68–96px
Card padding	36–48px
Component spacing	20–24px
Card radius	16px
Secondary radius	12px
Button radius	6px
Icon button radius	6px


Keep general interface elements medium-sized.

Reserve oversized typography for the hero and selected editorial transitions.

Translate the supplied spacing ranges into valid responsive CSS values. Use namespaced landing-page tokens so existing Tailwind utilities and authenticated application components retain their intended sizing.
6. Landing page structure
Implement the landing page in the following order.
Order	Section	Main visual
01	Navigation	Geometric V
02	Hero	Interactive particle sphere
03	Creative introduction	Kinetic typography
04	Studio demonstration	Interactive application preview
05	Capabilities	Image and video comparisons
06	How it works	Scroll-driven creative journey
07	Creative skills	Interactive skill selector
08	Creative gallery	Cinematic generated media
09	Projects	Saved creative workspace
10	Frequently asked questions	Minimal accordion
11	Final CTA	Particle V formation
12	Footer	Oversized Velora wordmark


Every section should have a distinct composition.

Avoid making the website feel like twelve identical containers stacked vertically.
7. Navigation bar
Create a transparent, minimal navigation bar integrated into the hero.
Left
- Custom geometric V logo.
- Velora wordmark.
- Clicking the logo returns to the top.
Centre
- Studio
- Features
- Skills
- Gallery
- FAQ
Use uppercase, widely tracked navigation labels.
Right
- Sign in
- Start creating with diagonal arrow icon.
The authenticated state should replace these actions with Open studio.
Behaviour
- Initially transparent.
- Transition into a solid dark-teal navigation surface after scrolling.
- Remain accessible when scrolling upward.
- Use subtle link underline or colour transitions.
- Maintain a stable header without layout shifts.
- Highlight the currently visible section.
Mobile navigation
- Logo on the left.
- Compact CTA and menu trigger on the right.
- Full-screen or full-width dark-teal navigation panel.
- Staggered navigation text entrance.
- Accessible keyboard interaction and focus management.
8. Hero section — Primary visual experience
This is the most important section of the entire website.

Create a full-viewport cinematic composition.
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  VELORA        STUDIO  FEATURES  SKILLS  GALLERY    SIGN IN  │
│                                             START CREATING  │
│                                                             │
│                                                             │
│                                   · · · · · ·               │
│                              ·                 ·            │
│                         ·                           ·       │
│  AI CREATIVE STUDIO   ·                               ·     │
│                     ·                                   ·   │
│  Imagine           ·          PARTICLE SPHERE            ·  │
│  in motion.         ·                                   ·   │
│                      ·                                 ·    │
│  Create images and     ·                             ·      │
│  videos through your       ·                     ·          │
│  imagination.                   · · · · · · ·               │
│                                                             │
│  [ START CREATING ↗ ]    VIEW DEMO                          │
│                                                             │
│  SCROLL TO EXPLORE                          01 / VELORA     │
└─────────────────────────────────────────────────────────────┘
Hero copy
Small uppercase eyebrow:
AI CREATIVE STUDIO

Main heading:
Imagine
in motion.

Description:
Create images and videos, refine every detail, and keep your ideas together in one creative workspace.

Primary CTA:
Start creating

Secondary CTA:
See how it works

Composition
- Left side contains typography and actions.
- Right side contains a large interactive particle sculpture.
- The particle sphere occupies approximately 50–60% of the desktop viewport width.
- Allow portions of the sphere to extend beyond the viewport.
- Position it slightly off-centre.
- Keep the text readable at every viewport size.
- Avoid placing the visual inside a rectangular card.
- Blend the animation naturally into the page background.
9. Signature WebGL particle animation
This is a critical implementation requirement.

Create a genuine procedural three-dimensional particle sphere inspired by the supplied Auros reference.

The effect should resemble thousands of illuminated particles suspended underwater, forming a rotating, breathing digital sculpture.
Technology
Prefer:
- Three.js
- React Three Fiber if appropriate to the project.
- Custom GLSL vertex and fragment shaders.
- GPU-based particle animation.
- GSAP ScrollTrigger for scroll-driven transformations.
- Motion for small interface animations where already installed.
Particle construction
- Desktop target of approximately 25,000–50,000 particles.
- Tablet target of approximately 12,000–20,000 particles.
- Mobile target of approximately 4,000–10,000 particles.
- Adapt dynamically to device performance.
- Distribute particles evenly across a sphere using spherical coordinates or Fibonacci distribution.
- Include more than one subtle depth layer.
- Use varying particle sizes.
- Make foreground particles slightly brighter.
- Fade particles naturally with depth.
- Create subtle latitude-like flows and curved particle bands.
- Add low-frequency procedural noise.
- Use soft-edged particle points.
- Do not render a solid sphere underneath.
- Preserve negative space between particles.
Particle colours
Use primarily:
- Tiffany Blue.
- Bioluminescent teal.
- Pale cyan.
- Liquid Mist.
- White.
- Very subtle neutral highlights.
The sphere should glow through particle density and brightness variation, with restrained additive blending.

Avoid excessive bloom.
Movement
The sphere should:
- Rotate slowly on its vertical axis.
- Drift slightly in three-dimensional space.
- Expand and contract subtly.
- Respond gently to cursor movement.
- Contain flowing particle currents.
- Maintain a calm, continuous motion.
- React to scrolling.
- Return smoothly to its resting state when the pointer leaves.
Suggested motion parameters
Interaction	Target
Complete rotation	45–75 seconds
Breathing cycle	6–10 seconds
Breathing scale variation	1.5–3%
Cursor displacement	3–6%
Cursor smoothing	Gentle damping
Initial formation	1.8–2.4 seconds
Desktop performance target	60 FPS
Mobile performance target	Stable 30 FPS or better


Use time-based animation so speed remains consistent across displays.
Entrance animation
When the page loads:
1. Render the dark-teal background immediately.
2. Display the navigation and readable hero content.
3. Introduce scattered illuminated particles.
4. Gradually assemble those particles into the sphere.
5. Reveal the hero headline line by line.
6. Fade in supporting text and buttons.
7. Transition into continuous breathing and rotation.
The website must remain usable while WebGL loads.

Do not introduce a blocking percentage loader.
Scroll transformation
When scrolling past the hero:
- Move the sphere toward the centre.
- Increase its scale slightly.
- Allow the particles to loosen.
- Transform the sphere into a flowing wave or spiral.
- Guide the user toward the next section.
- Fade the visual naturally before the product demonstration.
Where practical, reuse one particle system for the hero and final CTA.

Avoid creating multiple heavy WebGL canvases.
10. Kinetic typography section
Create an editorial transition immediately after the hero.

Small label:
THE CREATIVE PROCESS

Oversized moving words:
Imagine.
Create.
Refine.

Use large geometric typography that moves with scroll progress.

Supporting paragraph:
Start with a simple idea. Describe what you want, explore the result, and guide every change through conversation.

Animation
- Reveal each word through controlled masking.
- Introduce subtle horizontal movement.
- Allow particles to pass behind the typography.
- Use a small amount of depth separation.
- Preserve readable text throughout the animation.
- Avoid endless marquee behaviour.
- Avoid locking normal scrolling for long periods.
The transition should lead naturally into the application preview.
11. Interactive studio demonstration
This section must clearly explain what Velora actually does.

Section label:
THE STUDIO

Heading:
One conversation.
Endless possibilities.

Description:
Generate, edit and animate your ideas without leaving the conversation.

Create a large, realistic preview of Velora's application.
┌─────────────────────────────────────────────────────────────┐
│ VELORA                                 Product photography  │
├─────────────────┬───────────────────────────────────────────┤
│                 │                                           │
│ New chat        │  Create a cinematic perfume photograph.  │
│                 │                                           │
│ Studio          │  ┌─────────────────────────────────────┐  │
│ Projects        │  │                                     │  │
│ Skills          │  │           Product photograph        │  │
│                 │  │                                     │  │
│ Recent          │  └─────────────────────────────────────┘  │
│                 │                                           │
│ Campaign        │  Edit     Compare     Animate     Save   │
│ Photography     │                                           │
│                 │  ┌─────────────────────────────────────┐  │
│                 │  │ Make the lighting warmer...         │  │
│ Settings        │  └─────────────────────────────────────┘  │
└─────────────────┴───────────────────────────────────────────┘
Demonstration behaviour
Create a self-contained, pre-rendered product walkthrough.

The walkthrough should show:
1. A user describes a premium perfume photograph.
2. The prompt enters the conversation.
3. The agent displays a generation state.
4. A product photograph appears.
5. The user requests warmer lighting.
6. An edited result appears.
7. The user compares both results.
8. The user selects Animate.
9. A short video plays when a real example is available.
Provide controls to:
- Play
- Pause
- Restart
- Navigate between stages
Use actual available project media or clearly identified demonstration assets.

Do not trigger real fal generations, consume credits or simulate live backend activity while visitors browse the landing page.
12. Capabilities section
Section label:
WHAT YOU CAN CREATE

Heading:
From imagination
to creation.

Use an asymmetrical editorial layout with large visuals and interactive feature rows.

Each feature should contain:
- A small numerical identifier.
- Feature name.
- Short description.
- Relevant visual preview.
- Small diagonal arrow control.
01 — Generate images
Describe a scene, a product or a character. Turn your words into detailed visual concepts.

Visual direction:

Premium product photography with controlled lighting and reflective materials.
02 — Edit with words
Change backgrounds, adjust lighting and refine details while keeping your original image available.

Visual direction:

Interactive before-and-after slider.
03 — Bring images to life
Transform a still image into a moving scene with camera direction and cinematic motion.

Visual direction:

Short muted image-to-video demonstration with playback controls.
04 — Refine every version
Explore alternatives, compare changes and return to previous results.

Visual direction:

A sequence of three related creative versions.
05 — Create with references
Upload a photograph or select an earlier generation to guide your next result.

Visual direction:

Reference thumbnails flowing into a final composition.
06 — Keep everything together
Save your images, videos and conversations in organised creative projects.

Visual direction:

Project gallery preview.

Only advertise capabilities that are available in the implemented product. Clearly identify planned capabilities if they must appear.
13. How it works — Scroll-driven creative journey
Create a desktop layout with a sticky visual preview on the right and changing explanatory content on the left.

Section label:
HOW IT WORKS

Heading:
From one idea
to the final frame.

Step 01 — Describe
Start with a prompt or upload a reference image.

Show a composer with a sample prompt.
Step 02 — Generate
Velora uses the fal Agent SDK to turn your instructions into visual content.

Show a generation card transitioning into a completed image.
Step 03 — Refine
Change the lighting, background, composition or style through conversation.

Show an interactive comparison between the original and edited version.
Step 04 — Animate
Give your image movement with simple camera and motion instructions.

Show a real, available motion example.
Step 05 — Save
Organise your favourite results into projects and return whenever you need them.

Show the completed media being saved.
Interaction rules
- Smoothly transition the preview as each step becomes active.
- Display a restrained progress line.
- Use large, thin numerical indicators.
- Allow direct selection of any step.
- Preserve ordinary scrolling behaviour.
- Use stacked content on mobile.
14. Creative Skills section
Section label:
CREATIVE SKILLS

Heading:
A little direction
goes a long way.

Description:
Choose a creative skill to guide your generation with more precise instructions.

Use a clean two-column interactive layout.
Left column
Display six selectable feature rows.
Skill	Description
Product Photography	Professional composition and studio lighting
Cinematic Director	Camera movement, mood and atmosphere
Portrait Studio	Natural details and balanced lighting
Commercial Creator	Product-focused advertising visuals
Background Editor	Controlled background replacement
Image to Motion	Guided movement for still images


Right column
Display a large media preview corresponding to the selected skill.

When selecting a skill:
- Crossfade the preview.
- Update its short description.
- Display an example prompt.
- Update the active row indicator.
- Present a Use skill action.
Create a thin geometric network illustration using circles, connection lines and minimal shapes, inspired by the supplied reference.

The graphic should represent the relationship between ideas, references and generated results.
15. Creative gallery
Section label:
MADE WITH VELORA

Heading:
Explore what’s possible.

Create an editorial media gallery with mixed aspect ratios.

Use a combination of:
- Product photography.
- Architectural scenes.
- Cinematic environments.
- Fashion photography.
- Creative illustrations.
- Short-form video.
- Nature and landscapes.
Gallery requirements
- Asymmetrical layout.
- Large visual compositions.
- Consistent 12–16px corner radius.
- Minimal gaps.
- Lazy-loaded media.
- Meaningful alternative text.
- Muted video previews where available.
- No excessive card text.
On hover or keyboard focus:
- Slight image enlargement.
- Reveal creative category.
- Reveal View details.
- Reveal Use this prompt where supported.
Clicking an item opens an accessible media preview containing:
- Larger media.
- Prompt.
- Media type.
- Model information when available.
- Use prompt action.
Use “Made with Velora” only for actual Velora outputs. Otherwise, label the section “Creative examples”.

Do not invent generation metadata or use misleading stock imagery.
16. Projects section
Section label:
YOUR WORKSPACE

Heading:
Keep every idea
within reach.

Description:
Organise your conversations, images and videos into projects. Pick up where you left off and keep refining your work.

Create a recessed Liquid Deep panel containing a realistic representation of the Projects interface.

Include:
- Project cards.
- Thumbnail previews.
- Images and videos.
- Conversation history.
- Saved versions.
- Continue creating action.
Illustrate persistence using a smooth transition from an individual generated image into its project collection.

Maintain a clear distinction between demonstration data and actual user information.
17. Frequently asked questions
Create a minimal accordion section.

Section label:
QUESTIONS

Heading:
Good to know.

Include concise answers to:
1. What is Velora?
2. Can I create images and videos?
3. Can I upload my own photographs?
4. Can I edit a previously generated image?
5. What are creative skills?
6. How do generation allowances work?
7. What happens if I lose my internet connection?
8. Can I return to previous conversations?
9. How are my projects stored?
10. How do I get started?
Interaction
- Thin teal dividers.
- Medium-sized question typography.
- Animated plus and minus icons.
- Smooth expansion.
- Keyboard accessibility.
- Compact paragraphs.
Ensure all answers reflect actual implemented features, storage policies and generation limits.

Do not promise unlimited generations, permanently free access or guaranteed processing times.
18. Final CTA — Signature particle transformation
Create a large cinematic concluding section.

Background:

Liquid Deep #011D1C.

Small label:
YOUR NEXT IDEA

Main heading:
What will you
create next?

Supporting text:
Start with a few words. See where your imagination takes you.

Primary CTA:
Open Velora

Animation
Reintroduce the particle system from the hero.

As the section enters the viewport:
1. Small particles gather from the edges.
2. They travel along subtle curved paths.
3. They gradually form the geometric Velora V.
4. The V stabilises into a softly breathing particle sculpture.
5. The CTA becomes visible.
6. Subtle cursor interaction continues.
The final V formation should use actual three-dimensional particle positions.

Keep the animation elegant and computationally efficient.

The transition from a sphere at the beginning to the Velora mark at the end should visually represent an idea becoming a finished creation.
19. Footer
Create a large, restrained footer.

Include:
- Geometric V logo.
- Velora wordmark.
- Imagine in motion.
- Studio.
- Features.
- Skills.
- Projects.
- Privacy.
- Terms.
- Contact.
- Copyright year.
Use only routes that actually exist.

Add an oversized Velora wordmark near the bottom using tightly tracked typography and a subtle reveal animation.

Keep the footer clean.

Do not add:
- Fake social links.
- Fake company addresses.
- Newsletter forms without functionality.
- Unnecessary legal claims.
- Administrator links.
The private admin dashboard must never appear in the public landing-page navigation.
20. Motion design specification
All animation should follow a consistent motion system.
Animation	Duration
Button hover	180–250ms
Link hover	150–200ms
Icon movement	200–300ms
Card interaction	250–400ms
Content reveal	500–800ms
Headline reveal	800–1,200ms
Section transition	700–1,400ms
Hero particle formation	1,800–2,400ms
Media crossfade	450–650ms
Final V formation	1,500–2,500ms


Button interactions
Primary CTA:
- Animated gradient position.
- Diagonal arrow translates slightly.
- Restrained colour transition.
- Dark readable text.
- Six-pixel corner radius.
- No exaggerated scaling.
Secondary buttons:
- Transparent background.
- Silver text.
- Small underline reveal.
- Arrow movement.
Scroll interactions
- Masked typography reveals.
- Gentle parallax.
- Controlled media transitions.
- Staggered feature entrances.
- Subtle particle transformations.
- No scroll hijacking.
- No delayed response to user input.
Cursor interaction
Apply pointer interaction to the particle sculpture and selected feature visuals.

Do not replace the standard cursor globally.

Avoid large glowing cursor circles and distracting mouse trails.
21. Responsive design
Support desktop, laptop, tablet and mobile.
Desktop — 1280px and above
- Full WebGL experience.
- Large typography.
- Asymmetric editorial sections.
- Interactive particle sphere.
- Sticky creative walkthrough.
- Wide media previews.
Tablet — 768px to 1279px
- Reduced particle count.
- Smaller typography.
- Simplified sticky sections.
- Balanced horizontal spacing.
- Touch-accessible controls.
Mobile — Below 768px
- Single-column layout.
- Simplified navigation.
- Hero text remains immediately readable.
- Particle sculpture placed below or behind the headline with controlled opacity.
- Reduced particle density.
- Stacked product demonstrations.
- Touch-enabled comparison slider.
- Smaller headings.
- No horizontal overflow.
- Mobile-friendly CTA size.
Test at minimum:
- 360px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px
22. Technical implementation requirements
Use the existing Velora application stack.
Technology	Purpose
Next.js App Router	Application framework
React	Component architecture
TypeScript strict	Type safety
Tailwind CSS v4	Styling
Three.js	Particle rendering
React Three Fiber	Optional React integration
GLSL	Custom particle shaders
GSAP ScrollTrigger	Scroll-driven transformations
Motion	Existing component interactions
Lucide React	Interface icons
next/image	Optimised imagery
next/font	Font loading


Avoid introducing redundant animation libraries. If the existing project already supports the required interactions, reuse its dependencies.
Suggested component structure
- LandingNavbar
- LandingHero
- ParticleScene
- ParticleSphere
- ParticleLogo
- KineticTypography
- StudioShowcase
- CapabilitiesSection
- CreativeJourney
- ImageComparison
- SkillsShowcase
- CreativeGallery
- ProjectsShowcase
- FAQSection
- FinalCTA
- LandingFooter
- GradientButton
- SectionLabel
- MediaPreview
- ReducedMotionFallback
Keep the implementation modular.

Separate WebGL logic, shader source, animation orchestration, presentation components and landing-page content.

Use the supplied CSS variables through semantic design tokens.

Preserve existing application features, authentication, database infrastructure, API routes and administrative functionality.
23. Performance requirements
This website must remain stable on ordinary laptops and mobile devices.
WebGL optimisation
- Dynamically load heavy WebGL components.
- Use GPU-based particle transformations.
- Avoid recreating particle geometry every frame.
- Avoid React state updates inside animation loops.
- Limit device pixel ratio.
- Pause rendering when the page is hidden.
- Pause or reduce rendering outside the visible viewport.
- Dispose of WebGL buffers, textures and materials.
- Adapt particle density to device capability.
- Provide an attractive static fallback when WebGL is unavailable.
- Handle context loss gracefully.
- Respect reduced-motion preferences.
General optimisation
- Optimise images using modern formats.
- Lazy-load below-the-fold media.
- Use poster images for videos.
- Avoid loading every gallery video on initial render.
- Avoid unnecessary client-side components.
- Prevent layout shifts.
- Keep navigation and hero text available immediately.
- Do not block page rendering on particle initialisation.
- Clean up scroll listeners and animation timelines during navigation.
Performance targets
Metric	Target
Lighthouse accessibility	95+
Lighthouse performance	90+ where practical
Largest Contentful Paint	Under 2.5 seconds
Cumulative Layout Shift	Under 0.1
Interaction to Next Paint	Under 200ms


Measure the implemented page and report actual results honestly.
24. Accessibility
- Use semantic HTML.
- Use one primary H1.
- Maintain logical heading hierarchy.
- Provide keyboard navigation.
- Include visible focus indicators.
- Label all interactive icons.
- Provide appropriate image alternative text.
- Decorative particle canvases should be hidden from assistive technology.
- Provide pause controls for continuously moving decorative content.
- Respect prefers-reduced-motion.
- Ensure readable colour contrast.
- Do not communicate status using colour alone.
- Provide accessible media playback controls.
- Preserve functionality at browser zoom levels up to 200%.
25. Application integration rules
Velora already has a planned application architecture.

The landing-page implementation must not interfere with:
- Google authentication.
- Email OTP authentication.
- JWT cookies.
- Upstash Redis sessions.
- Neon PostgreSQL.
- Drizzle ORM.
- Cloudflare R2.
- fal Agent SDK.
- Generation allowances.
- User projects.
- Administrative permissions.
- API key management.
Route mapping
Action	Destination
Logo	/
Sign in	/login
Start creating	/signup or existing authentication flow
Open studio	/studio
Features	Landing-page anchor
Skills	Landing-page skills section
Gallery	Landing-page gallery section
FAQ	Landing-page FAQ section
Use skill	Authenticated Studio with selected skill
Use prompt	Authenticated Studio with editable prompt


Preserve selected skills and prompts across authentication when the existing application supports it.

Never expose:
- API secrets.
- Billing credentials.
- Database connection strings.
- Redis tokens.
- Private administration information.
- Private user conversations.
- Other users' generated assets.
No landing-page interaction should consume AI generation credits automatically.
26. Implementation sequence
Follow this order:
1. Inspect the existing repository and project conventions.
2. Read the Velora planning document and Veeshree project memory when available.
3. Inspect the supplied Auros style references.
4. Identify existing reusable components and dependencies.
5. Establish scoped landing-page design tokens.
6. Build the responsive navigation and layout.
7. Implement the hero typography and CTA.
8. Create the particle sphere prototype.
9. Verify WebGL performance before expanding animation.
10. Implement kinetic typography.
11. Build the Studio showcase.
12. Implement feature sections.
13. Build the scroll-driven creative journey.
14. Implement the skills interaction.
15. Add the media gallery.
16. Build Projects and FAQ.
17. Implement the final particle V transformation.
18. Connect authentication-aware navigation.
19. Test responsive layouts.
20. Test accessibility and reduced-motion behaviour.
21. Check runtime errors and production build.
22. Optimise performance.
23. Update Veeshree project memory with completed work and decisions.
Prioritise the navigation, hero, particle animation, Studio demonstration and primary conversion flow if the implementation deadline is tight.
27. Final quality expectations
The finished website should feel:
- Premium.
- Cinematic.
- Minimal.
- Intentional.
- Technically sophisticated.
- Fluid.
- Consistent.
- Responsive.
- Fast.
- Easy to understand.
The most important design elements are:
1. The interactive three-dimensional particle sphere.
2. The deep-teal colour system.
3. The large, precisely tracked typography.
4. The product demonstration.
5. The kinetic scroll transitions.
6. The interactive before-and-after comparison.
7. The final particle formation into the Velora logo.
Do not submit a generic landing-page template.

Do not replace the requested particle sculpture with a static radial gradient, simple CSS circle or animated background video.

Do not add unrelated functionality.

Do not change the existing backend architecture.

Before considering the implementation complete, visually inspect every section on desktop and mobile, verify navigation, check browser console errors and confirm the production build succeeds.

At completion, provide:
- Implemented sections.
- Files created or modified.
- Dependencies added.
- Animation techniques used.
- Performance measurements.
- Accessibility checks.
- Remaining limitations.
- Any assets requiring replacement.
End of prompt.
My recommendations specifically for Velora
I would keep the landing page and authenticated application visually related while giving each environment the right amount of animation.
Element	Landing page	Authenticated Studio
Background	Liquid Abyss	Liquid Deep
Typography	Large, cinematic	Medium, functional
Particle animation	Full interactive experience	Minimal or absent
Gradients	Signature CTA	Selected actions
Motion	Scroll-driven	Short micro-interactions
Creative media	Large showcases	User-generated results
Layout	Editorial	Productivity focused
Theme	Dark by default	Dark, light and system


The three animations I would prioritise
1. Hero particle sphere

Thousands of teal particles slowly assembling into a rotating three-dimensional sphere.

2. Creative transformation

Scrolling gradually transforms the sphere into a particle wave, revealing the interactive Studio demonstration.

3. Final Velora formation

The particles return at the end and assemble into the geometric V logo.

This gives the entire landing page a connected visual story.

Imagine → Create → Refine → Velora.

Given our remaining development time, I would allocate a maximum of three to four focused hours to the initial landing-page implementation. Prioritise the hero and real product showcase, then introduce the remaining animations once the core generation workflow is stable.