MASTER IMPLEMENTATION PROMPT — VELORA PHASES 31–37
1. Project context
You are a senior full-stack product engineer responsible for completing and stabilising Velora, an AI-powered creative workspace built for the GoStudio.ai Product Engineering internship assignment.

Repository: G:\projects\Velora

Product: Velora

Tagline: Imagine in motion.

Production target: https://veloradotai.vercel.app

Development deadline: December 18, 2026.

Recording and submission preparation: December 19, 2026.

Expected assignment deadline: December 20, 2026, 10:20 PM IST.

The application already contains an extensively developed frontend, authentication system, database architecture, administration interface, project management, generation workflow and animated landing page.

Your responsibility is to complete missing functionality, correct architectural mistakes, eliminate simulated behaviour from real generation paths, validate integrations and prepare the application for submission.

This is a continuation of an existing project.

Do not rebuild the application from scratch.
2. Highest-priority assignment requirement
The assignment explicitly requires:
Build an AI creative agent using the fal Agent SDK that allows users to generate or edit images and videos through conversation.

The current implementation uses the standard fal model client and direct generation queue methods.

The following methods are currently being used:
- fal.subscribe()
- fal.queue.submit()
- fal.queue.status()
- fal.queue.result()
These provide direct model execution. They do not independently satisfy the requirement to build the application using the fal Agent SDK.

The actual fal Agent SDK must become the primary orchestration engine of Velora.

A successful implementation must demonstrate:
- Natural-language requests.
- Agent-managed generation.
- Agent-managed conversational context.
- Agent responses.
- Questions and approvals.
- Reference-based editing.
- Agent-generated media artifacts.
- Generation recovery.
- Persistent conversations.
- Image and video handling where funded.
Do not simply rename the current generation functions or wrap existing direct model calls inside a function named Agent.

The underlying implementation must genuinely use the official fal Agent SDK.
3. Mandatory repository instructions
Before writing any code:
1. Read the root AGENTS.md.
2. Read the relevant Next.js documentation inside node_modules/next/dist/docs/.
3. Inspect the installed Next.js version and follow its current conventions.
4. Read the Veeshree memory guidelines.
5. Inspect the current Git status and recent commits.
6. Read the current README and engineering write-up.
7. Inspect the current database schema and existing migrations.
8. Review the installed fal SDK package and its TypeScript declarations.
9. Verify the latest official fal Agent SDK documentation.
10. Identify existing functionality that can be retained.
Veeshree requirements
Use available Veeshree MCP tools where present.

Otherwise, read:
- docs/memory/constraints.md
- docs/memory/current-state.md
- docs/memory/tasks.md
- docs/memory/rejected.md
- docs/memory/decisions/001-velora-v1-architecture.md
- Other applicable architectural decisions.
Update project memory after completing each significant phase.

Create decision records for significant architectural corrections where appropriate.

Record failed approaches and their causes.

Never write credentials, private prompts, user information or authentication data into project memory.

Correct the outdated December 18, 6:00 AM deadline in project memory using the updated schedule provided above. Preserve the December 18 development target.
4. STRICT UI/UX PRESERVATION RULES
Do not redesign the existing application.

The current UI/UX has already been designed and approved.

Preserve all existing:
- Layouts.
- Typography.
- Colour palettes.
- Dark and light themes.
- Component dimensions.
- Navigation structure.
- Landing-page composition.
- Particle animations.
- Three.js shaders.
- Kinetic typography.
- Sidebar behaviour.
- Studio workspace.
- Prompt composer.
- Buttons and icons.
- Media cards.
- Comparison modal.
- Projects interface.
- Skills interface.
- Settings interface.
- Admin dashboard.
- Toast styling.
- Responsive behaviour.
- Existing motion and transitions.
Protected landing-page files
Avoid unnecessary changes to:
- components/landing/LandingHero.tsx
- components/landing/LandingNavbar.tsx
- components/landing/LandingSections.tsx
- components/landing/ParticleCanvas.tsx
- components/landing/particle-shaders.ts
- components/landing/landing-data.ts
- app/globals.css
Allowed frontend changes are limited to:
- Connecting existing controls to working backend functionality.
- Correcting inaccurate product claims.
- Fixing functional bugs.
- Adding missing loading, error and disabled states using existing styles.
- Supporting real agent questions and approvals.
- Correctly displaying image and video results.
- Correcting accessibility defects.
- Adding essential controls that are currently missing using existing component patterns.
Do not introduce another design system.

Do not replace working components unnecessarily.

Do not introduce a new frontend framework.

Do not modify the visual identity.

Capture baseline screenshots of important existing pages before making frontend changes where browser testing is available. Compare them again before completing the work.
5. Existing technology stack
Continue using the existing architecture.
Layer	Technology
Framework	Next.js 16 App Router
Frontend	React 19
Language	Strict TypeScript
Package manager	pnpm
Styling	Tailwind CSS v4
Authentication	Auth.js
Email	Nodemailer and Gmail OTP
Session management	JWT cookies and Upstash Redis
Database	Neon PostgreSQL
ORM	Drizzle ORM
Rate limiting	Upstash Ratelimit
Storage	Existing private Upstash Blob integration
AI	Official fal Agent SDK
Streaming	Server-Sent Events
Toast notifications	Sonner
Icons	Lucide React
Testing	Vitest
Browser testing	Playwright
Deployment	Vercel
Development memory	Veeshree


Do not introduce unnecessary dependencies.

Do not migrate the existing application to another database, authentication system, framework or storage provider without a demonstrated technical requirement.

Do not add another LLM provider to perform orchestration already supported by fal Agent.
6. Official fal Agent SDK documentation
Read the following official documentation before implementing Phase 31.
Documentation	Link
SDK overview	https://fal.ai/docs/documentation/agent/sdk
Client configuration	https://fal.ai/docs/documentation/agent/sdk/configuration
Responses and recovery	https://fal.ai/docs/documentation/agent/sdk/responses
Questions and approvals	https://fal.ai/docs/documentation/agent/sdk/inputs
Media and costs	https://fal.ai/docs/documentation/agent/sdk/media
Conversations and history	https://fal.ai/docs/documentation/agent/sdk/resources
Models and settings	https://fal.ai/docs/documentation/agent/sdk/settings
Skills	https://fal.ai/docs/documentation/agent/sdk/skills
Coding-agent guidance	https://fal.ai/docs/documentation/agent/sdk/for-agents
Access and pricing	https://fal.ai/docs/documentation/agent/access-and-pricing
Data retention	https://fal.ai/docs/documentation/agent/retention
Account billing	https://fal.ai/docs/platform-apis/v1/account/billing
Model usage	https://fal.ai/docs/platform-apis/v1/models/usage


SDK version verification
The existing repository references @fal-ai/client version 1.11.0.

Earlier official documentation used:

@fal-ai/client@1.11.0-alpha.4

Do not automatically downgrade or upgrade the dependency based on this information.

Instead:
1. Inspect the installed package.
2. Verify whether the installed package exposes the official Agent SDK methods.
3. Read its TypeScript declarations.
4. Compare them with the current official documentation.
5. Select a compatible documented release if necessary.
6. Confirm Node.js runtime compatibility.
7. Pin the verified package version.
8. Update the pnpm lockfile consistently.
9. Document the reason for any dependency change.
Never invent SDK methods, payload structures, status names or response fields.
PHASE 31 — REAL FAL AGENT SDK INTEGRATION
Priority: Critical
Estimated duration: 2–3 hours
Objective
Replace the current direct-model generation architecture with genuine fal Agent SDK orchestration.
Existing files to inspect
- lib/fal/client.ts
- lib/generations/runner.ts
- lib/generations/tickets.ts
- lib/conversations/history.ts
- lib/db/schema.ts
- lib/db/ownership.ts
- app/api/generations/route.ts
- app/api/generations/[id]/stream/route.ts
- app/api/generations/[id]/respond/route.ts
- components/studio/StudioWorkspace.tsx
- components/studio/GenerationProgressCard.tsx
Inspect additional related files as necessary.
31.1 Create a central server-side Agent SDK integration
Organise the fal integration into clearly defined responsibilities.

Suggested structure:
lib/fal/
    client.ts
    agent.ts
    conversations.ts
    responses.ts
    artifacts.ts
    usage.ts
    errors.ts
    types.ts
Adapt the structure to the existing repository.

Avoid unnecessary files or duplicate abstraction layers.

All fal Agent SDK operations should be isolated from frontend components.

Responsibilities include:
- Initialising the SDK.
- Resolving authorised provider credentials.
- Creating agent responses.
- Retrieving agent responses.
- Observing response progression.
- Managing conversations.
- Processing media artifacts.
- Answering agent questions.
- Handling approval decisions.
- Cancelling generations.
- Retrieving available cost and token information.
- Translating provider errors into application errors.
Never expose fal credentials to browser code.
31.2 Use genuine Agent SDK methods
Verify the current equivalents of these documented SDK methods:
Method	Purpose
createFalClient().agent	Create an Agent SDK client
agent.run()	Execute an agent request
agent.stream()	Submit and observe an agent request
agent.responses.create()	Create a recoverable response
agent.responses.retrieve()	Retrieve an existing response
agent.responses.stream()	Observe an existing response
agent.responses.wait()	Wait for an existing response
agent.responses.answer()	Answer a pending question
agent.responses.cancel()	Request cancellation
agent.conversations	Manage conversation context
agent.artifacts.retrieve()	Retrieve generated media


For the persistent Velora generation workflow, prefer the documented create-then-observe architecture.

The server must save the provider response identifier immediately after acceptance.

Do not depend exclusively on a long-running HTTP request remaining open.
31.3 Implement agent-managed conversations
Each Velora conversation should be linked to its actual corresponding fal Agent conversation.

Preserve:
- Internal conversation ID.
- Owner ID.
- Provider connection ID.
- Provider conversation ID.
- Provider response IDs.
- Creation time.
- Last updated time.
- Conversation title.
- Message history.
Expected behaviour
User sends:
Create a luxury perfume bottle on black marble with cinematic lighting.

The agent generates an image.

User follows up:
Keep the same perfume bottle and change the background to warm beige.

The agent receives the previous conversation context and appropriate reference artifact.

User follows up:
Animate this image with a slow cinematic camera movement.

The agent continues the existing creative conversation using that specific image.

Do not treat every prompt as an unrelated text-to-image request.

Ensure that customers cannot access another user's conversation through a shared fal provider account.

Never expose unrestricted provider conversation listings to the frontend.
31.4 Implement genuine agent reasoning and task selection
Allow the official fal Agent to interpret natural-language instructions.

Support:
- Text-to-image.
- Image-to-image editing.
- Reference-based generation.
- Image-to-video.
- Text-to-video when permitted.
- Clarification questions.
- Approval requests.
- Creative follow-ups.
Avoid hardcoding the application to a single model.

Use documented Agent SDK configuration to control preferred models, allowed operations, output count and available generation settings.

Enforce spending limits and operation restrictions using reliable server-side or provider-supported mechanisms.

Never depend solely on natural-language instructions to enforce financial restrictions.

Do not display hidden chain-of-thought or fabricated reasoning.

Display user-facing agent messages, documented tool activity and generation events.
31.5 Implement real question and approval handling
The current question-handling implementation must be replaced or extended to process genuine pending Agent SDK inputs.

Handle:
- Free-text clarification.
- Single-choice responses.
- Multiple-choice responses where supported.
- Approval.
- Rejection.
- Additional information requests.
- Generation settings confirmation.
- Provider spending approvals where supported.
When the agent requests input:
1. Persist the provider response and pending input identifiers.
2. Mark the generation as awaiting input.
3. Display the existing inline question component.
4. Validate ownership when an answer arrives.
5. Submit the answer through the official SDK.
6. Resume the same agent response.
7. Continue observing progress.
8. Prevent duplicate answers.
Do not create a new generation just because the agent asked a question.

Do not fabricate pending questions using keyword matching.

Do not automatically approve expensive generation operations.
31.6 Implement correct response snapshot handling
The Agent SDK can return complete response snapshots during streaming.

The implementation must:
- Replace the previous snapshot appropriately.
- Avoid duplicated assistant messages.
- Avoid repeated output text.
- Avoid duplicated artifacts.
- Avoid duplicate credit deductions.
- Preserve the latest valid response state.
- Ignore stale or out-of-order updates where sequence information exists.
Some Agent SDK convenience properties may be implemented as getters and may disappear during JSON serialisation.

Explicitly translate provider responses into safe application response objects.

Never forward the entire raw SDK response directly to the browser.
Application generation states
State	Meaning
Preparing	Validating and reserving
Submitted	Provider accepted the request
Queued	Waiting for execution
Generating	Agent is processing
Awaiting input	User response required
Reconnecting	Restoring existing execution
Completed	Valid output available
Failed	Confirmed generation failure
Cancelling	Cancellation requested
Cancelled	Cancellation confirmed


Map these states to documented provider behaviour.

Use only meaningful status information.

Do not generate fake progress percentages.
31.7 Implement reliable recovery
Before sending a generation request:
- Generate a stable idempotency key.
- Persist the exact provider request body securely.
- Associate it with the user and conversation.
- Reserve the required user allowance.
- Ensure the same logical submission cannot reserve another allowance.
After acceptance:
- Save the provider response ID.
- Save provider conversation identifiers.
- Save provider connection ownership.
- Start observation.
When a user refreshes or loses connectivity:
1. Retrieve the existing generation from PostgreSQL.
2. Verify the owner.
3. Retrieve the provider response using its existing identifier.
4. Resume streaming or use a polling fallback.
5. Restore pending agent questions.
6. Restore completed artifacts.
7. Reconcile the ticket once.
If the initial provider acknowledgement is uncertain, use documented idempotency recovery with the original key and request body.

Never blindly resubmit a possibly accepted paid generation.

A disconnected browser must not automatically trigger another paid request.
31.8 Phase 31 acceptance criteria
Phase 31 is complete only when:
- [ ] Official fal Agent SDK methods are used in the primary workflow.
- [ ] New conversations are managed through the Agent SDK.
- [ ] Follow-up prompts preserve provider context.
- [ ] Agent responses are correctly persisted.
- [ ] Agent questions can be answered.
- [ ] Agent approvals can be accepted and declined.
- [ ] Existing generations can be recovered.
- [ ] Duplicate submissions are prevented.
- [ ] Agent artifacts are extracted correctly.
- [ ] Existing UI/UX remains intact.
- [ ] TypeScript validation passes.
- [ ] Tests cover SDK response mapping and recovery.
- [ ] No simulated response is presented as a real Agent SDK result.
PHASE 32 — LIVE GENERATION, PROVIDER ACCESS AND COST VERIFICATION
Priority: Critical
Estimated duration: 1 hour
Objective
Prove that Velora can generate actual media through the Agent SDK.
32.1 Verify credentials and permissions
Check the existence and configuration of:
- FAL_KEY
- FAL_BILLING_KEY
- AI_DAILY_BUDGET_USD
- MAX_CONCURRENT_GENERATIONS
Never print their sensitive values.

Verify:
- Agent permission availability.
- Account accessibility.
- SDK authentication.
- Provider billing access.
- Available generation allowance.
- Provider spending restrictions.
- Model availability.
- Configured account and workspace consistency.
The generation key should have the appropriate AGENT permission preset.

A separate billing credential should be used where necessary.

Avoid using unrestricted full-access credentials.
32.2 Verify free generation availability
The user's fal dashboard previously displayed:
- 17 free images.
- 4 free videos.
- $0.00 available paid balance.
Do not assume the dashboard's free generation allowance applies to API and Agent SDK requests.

Verify actual availability through supported account documentation, permissions and authorised integration testing.

The previous direct-model integration returned:

403 Forbidden: Exhausted balance

Investigate whether that failure is related to:
- Direct model execution.
- Model eligibility.
- API access.
- Agent permissions.
- Insufficient account balance.
- Account-specific generation availability.
Do not automatically purchase credits, add payment methods or enable automatic top-ups.

Never execute paid generation without explicit spending authorisation and a valid reservation.

If the account cannot execute the Agent SDK, report the specific blocker while completing all independent development work.
32.3 Model candidates
Check availability of the following user-supplied model candidates.
Image generation
- FLUX.3 Klein.
- FLUX.2 Klein 9B.
- Z Image Turbo.
- Krea 3 Text to Image.
- Nano Banana 3.
Image editing
- FLUX.3 Klein Image Editing.
- Krea 3 Edit.
- Nano Banana 3 Edit.
- Bria RMBG 2.0.
- Birefnet Background Removal V2.
- Image Outpaint.
- SeedVR2.
- Recraft Crisp Upscale.
Video generation
- HappyWan Image to Video.
- HappyWan Text to Video.
- HappyWan Prime Image to Video.
- H3 Max Image to Video.
- H3 Max Turbo Reference to Video.
- MiniMax H3 Max Keyframes.
Treat this as a candidate catalogue.

Confirm actual endpoint availability, eligibility, pricing and supported inputs through the current Agent SDK.

Do not claim a model is free unless verified for the selected account and execution method.

Prioritise one reliable image-generation model, one editing model and one affordable video model.
32.4 Perform a controlled integration test
When a permitted funded or confirmed free execution path exists, use a single image request.

Example prompt:
Create one photorealistic premium perfume product photograph. A matte black rectangular perfume bottle with a brushed silver cap, placed on pale travertine stone, soft morning sunlight from the left, restrained reflections, clean luxury advertising composition.

Record safely:
- Internal request ID.
- Provider response ID.
- Provider conversation ID.
- Model used.
- Generation duration.
- Final status.
- Number of outputs.
- Media type.
- Available cost.
- Balance change when available.
Do not include private account identifiers or credentials in public documentation.
Acceptance criteria
- [ ] One genuine Agent SDK generation completes.
- [ ] The generated image appears in Studio.
- [ ] The image opens in the preview.
- [ ] The image can be downloaded.
- [ ] Refresh restores the completed generation.
- [ ] Generation history reflects the correct status.
- [ ] The user is charged only once.
- [ ] Provider access and funding restrictions are documented accurately.
PHASE 33 — REAL IMAGE EDITING, ARTIFACT REUSE AND MEDIA PERSISTENCE
Priority: Critical
Estimated duration: 1.5–2 hours
33.1 Fix reference-based editing
The existing application records sourceAssetId, but direct live generation currently submits only the prompt.

Correct this implementation.

When a user selects an image for editing:
1. Verify ownership of the selected asset.
2. Resolve its provider artifact identifier or private storage location.
3. Attach the selected reference using the documented Agent SDK media format.
4. Submit the user's editing instructions.
5. Keep the existing conversation context.
6. Save the resulting artifact.
7. Link the new asset to its original source.
8. Preserve the original media.
Example
Original:
Create a premium black perfume bottle.

Edit:
Keep the bottle shape, colour, cap and label unchanged. Replace only the background with warm beige marble and softer sunlight.

The second generation must actually receive the selected reference.

Do not promise exact visual identity preservation if the underlying model cannot guarantee it.
33.2 Support earlier-generation references
A user should be able to:
- Generate Image A.
- Generate Image B.
- Generate Image C.
- Select Image A again.
- Request a new edit based on Image A.
The selected reference must take precedence over an ambiguous assumption that the latest image is always the intended source.

Maintain accurate parent-child relationships between assets.
33.3 Fix media URL handling
Separate the following concepts:
- Private storage object key.
- Browser-accessible authorised preview URL.
- Provider artifact identifier.
- Provider output URL.
- Temporary signed download URL.
Do not use a raw private storage key as the frontend image source.

Use the existing owner-checked media endpoint or secure short-lived signed URLs.

Inspect:
- lib/storage/blob.ts
- lib/storage/r2.ts
- lib/storage/upload-validation.ts
- app/api/uploads/route.ts
- app/api/assets/[id]/route.ts
- lib/generations/runner.ts
Ensure that generated media and uploaded references display correctly after reopening conversations.
33.4 Durable project storage
The current implementation stores generated provider URLs directly.

Provider URLs may have retention or expiration policies.

When a user saves an asset to a project:
- Copy the approved provider output into the existing private storage service.
- Validate the content type and expected size.
- Verify that the file was saved successfully.
- Persist its private storage key.
- Retain relevant provider metadata.
- Avoid duplicate uploads.
- Ensure project access is restricted to the owner.
- Display the existing saving and completion feedback.
Use trusted provider URLs and validated media sources.

Do not allow unrestricted server-side retrieval of arbitrary user-provided URLs.

Keep the current Upstash Blob integration if reliable.

Avoid maintaining two competing active storage implementations.
33.5 Fix comparison functionality
Preserve the current ImageCompareModal design.

Ensure:
- The correct original image appears.
- The edited version appears.
- The slider works using mouse and touch.
- Different aspect ratios are handled correctly.
- Keyboard navigation works.
- Expired media receives a useful error.
- Opening and closing comparison consumes no generation allowance.
33.6 Upload transport verification
Verify that the current advertised 10 MB upload limit works in the deployed Vercel environment.

If the hosting request-body limit conflicts with the existing upload route, implement an appropriate secure direct-upload workflow or reduce the advertised limit to a tested supported size.

Keep validation for:
- JPEG.
- PNG.
- WebP.
- File size.
- Magic bytes.
- Actual image dimensions.
- Corrupted files.
- Ownership.
Acceptance criteria
- [ ] Uploaded image editing works.
- [ ] Previously generated image editing works.
- [ ] Original files remain available.
- [ ] Comparison works correctly.
- [ ] Saved project media survives provider URL expiry.
- [ ] Another user cannot retrieve the media.
- [ ] Upload failures preserve valid prompt content.
- [ ] The existing visual interface remains unchanged.
PHASE 34 — CREDIT ACCOUNTING, SPENDING PROTECTION AND ADMINISTRATION
Priority: Critical
Estimated duration: 2 hours
34.1 Separate application allowances and actual provider money
Velora uses two separate accounting systems.
User generation allowance
Approved reviewers receive up to:
Media type	Allowance
Images	2
Videos	1


Subject to available provider funding.

These are one-time reviewer grants unless the administrator explicitly adds more.

New ordinary accounts must not automatically receive paid generation access.
Provider balance
The provider balance represents actual available fal generation funds.

Do not convert application tickets into assumed dollar values.

Granting additional Velora tickets does not increase the fal account balance.
34.2 Fix daily spending enforcement
The existing implementation checks whether AI_DAILY_BUDGET_USD is greater than zero.

That is insufficient as a real spending cap.

Implement:
- Actual daily spending records.
- Reserved generation cost.
- Confirmed generation cost.
- Pending or unknown generation cost.
- Daily available budget.
- Configurable daily reset boundary.
- Provider connection association.
- Global generation pause.
- Per-user allowance checks.
- Global and per-user concurrency controls.
Document the reset timezone.

Use precise monetary units to avoid floating-point accounting errors.

Before initiating paid generation:
1. Check authentication.
2. Check account status.
3. Verify ownership.
4. Check rate limits.
5. Verify user allowance.
6. Verify provider availability.
7. Resolve a reliable maximum permitted cost.
8. Check the remaining application spending budget.
9. Reserve the user ticket and monetary allowance safely.
10. Create the generation record.
11. Call the provider.
If the selected Agent SDK operation cannot be reliably bounded, disable unattended paid execution until a safe configuration or explicit approval mechanism is available.

Never permit unlimited spending merely because the configured budget is positive.
34.3 Improve transaction safety
Inspect the existing ticket reservation and finalisation logic.

Ensure atomic and idempotent behaviour for:
- Concurrent submission.
- Double-clicking Send.
- Refresh during generation.
- Simultaneous browser tabs.
- Concurrent stream observers.
- Repeated completion events.
- Duplicate provider callbacks.
- Failed database operations.
- Abandoned generation requests.
- Repeated administrative grants.
Use PostgreSQL constraints and transactions as the authoritative protection.

Redis locks may provide temporary coordination but must not be the only safeguard.

If PostgreSQL reservations and generation creation currently occur through separate operations, consolidate them where supported or implement durable recovery for partial failures.

Ensure that the selected Neon connection and Drizzle driver support the transaction patterns being used.

Do not hold database transactions open across external generation calls.
34.4 Correct ticket outcomes
Scenario	Expected action
Successful image generation	Consume one image ticket
Successful image edit	Consume one image ticket
Successful video generation	Consume one video ticket
Demonstration placeholder	Consume zero real tickets
Agent clarification	No additional ticket
Waiting for approval	No additional ticket
Download	Free
Comparison	Free
Save to project	Free
Browser refresh	No additional ticket
Confirmed unbilled failure	Release reservation
Uncertain submission	Preserve reservation pending reconciliation
Cancellation	Reconcile actual provider outcome
Duplicate request	Return existing logical job


Do not automatically assume every provider cancellation or failure is financially free.
34.5 Correct demo mode
The existing simulated SVG generation must never be treated as genuine AI output.

Implement explicit separation between:
- Real generation.
- Development simulation.
- Provider unavailable.
- Insufficient credits.
Demo mode must:
- Be deliberately configured.
- Be visibly identified.
- Consume zero real user tickets.
- Consume zero monetary budget.
- Never fabricate provider usage.
- Never appear silently after a paid generation fails.
- Never appear in the submission video as genuine AI generation.
Production generation should fail gracefully when real generation is unavailable.

Do not delete existing demo preview functionality if it is useful for development.
34.6 Rate limiting
Inspect the existing Upstash Ratelimit implementation.

Apply appropriate server-side limits to:
- OTP requests.
- OTP verification.
- Authentication attempts.
- Generation submissions.
- Generation approvals.
- Upload requests.
- Project operations.
- Asset downloads where appropriate.
- Admin actions.
- Provider balance refreshes.
Ensure the rate-limiting service's timeout behaviour cannot inadvertently approve paid requests.

Use bounded retries and backoff.

Return meaningful HTTP 429 responses with retry information.

Avoid excessive Redis requests on harmless interface interactions.
34.7 Administration improvements
Preserve the current admin interface.

Complete the following:
- View registered users.
- Search users.
- View account status.
- View current image tickets.
- View current video tickets.
- Grant additional tickets.
- Deduct available unused tickets.
- Suspend users.
- Restore users.
- Pause generation.
- Revoke active sessions.
- Manage administrator roles.
- Protect the last super administrator.
- Record audit events.
The super-admin account must bootstrap only through the verified environment email.

Normal users must never receive admin permissions based on frontend state.

Ensure a user with revoked permissions immediately loses protected server access.
34.8 Provider balance and credential management
Complete the existing provider status functionality.

Display available information:
- Provider connection name.
- Masked key fingerprint.
- Account status.
- Current available balance.
- Usage over the selected period.
- Reported image generation spending.
- Reported video generation spending.
- Reported input and output tokens.
- Active generation count.
- Last successful synchronisation.
- Billing permission errors.
- Configured application spending threshold.
Do not report unknown provider usage as zero.

Avoid repeatedly polling provider billing endpoints for every frontend request.

Cache appropriate balance snapshots in Upstash.
Multiple provider accounts
Support manually switching between authorised fal accounts if safely achievable within the deadline.

Requirements:
- Separate provider records.
- Encrypted provider keys.
- Separate optional billing credentials.
- Server-only encryption master key.
- Masked credential display.
- Super-admin-only management.
- Audit logging.
- Manual default account selection.
- Existing conversation account preservation.
- No automatic failover during active generations.
Do not combine balances from multiple keys belonging to the same account.

Do not use multiple accounts to evade provider restrictions.

If secure multi-account management cannot be completed within the deadline, keep a single working provider and document account rotation as V2.

The core generation workflow takes priority.
PHASE 35 — COMPLETE VIDEO GENERATION AND CREATIVE SKILLS
Priority: High
Estimated duration: 1–1.5 hours
35.1 Fix the existing Animate action
The current frontend appears to submit image requests even when attempting animation.

Inspect:
- components/studio/StudioWorkspace.tsx
- components/studio/GenerationProgressCard.tsx
- lib/generations/runner.ts
- app/api/generations/route.ts
Correct the complete request lifecycle.

When a user clicks Animate:
1. Select the current image as the reference.
2. Set the intended output type to video.
3. Preserve the reference thumbnail.
4. Populate an editable motion prompt.
5. Display the remaining video allowance.
6. Validate provider video availability.
7. Submit through the Agent SDK.
8. Process video artifacts correctly.
9. Display a video player.
10. Store the completed media.
11. Consume the correct video ticket.
35.2 Video result handling
Support documented Agent SDK video artifacts.

Do not assume every completed request returns an images array.

Correctly distinguish:
- Image.
- Video.
- Text-only response.
- Intermediate artifact.
- Final artifact.
- Unsupported media.
- Pending generation.
- Failed generation.
- Awaiting user input.
The existing media card should render video with:
- Playback controls.
- Pause.
- Seek.
- Fullscreen.
- Download.
- Save to project.
- Appropriate poster where available.
Do not autoplay videos with sound.

If video budget is unavailable, disable submission with an accurate explanation.
35.3 Creative skills
Inspect:
- lib/skills/presets.ts
- app/skills/page.tsx
Verify that selecting a skill actually influences the submitted generation instructions.

Maintain the six existing skills:
1. Product Photography.
2. Cinematic Director.
3. Portrait Studio.
4. Commercial Creator.
5. Background Editor.
6. Image to Motion.
Each skill must:
- Have a clear purpose.
- Preserve the user's original instruction.
- Supply relevant creative guidance.
- Be removable before submission.
- Avoid accidental automatic generation.
- Avoid unnecessary multiple model calls.
Review these references where useful:
- https://github.com/fal-ai-community/skills
- https://github.com/fal-ai-community/skills/tree/main/skills/commercial
- https://github.com/fal-ai-community/skills/tree/main/skills/ugc
- https://github.com/fal-ai-community/skills/tree/main/skills/marketing
- https://github.com/higgsfield-ai/skills/tree/main/higgsfield-product-photoshoot
Check applicable licences before reusing material.

Prefer the current lightweight prompt presets when native Agent SDK skills would unexpectedly persist across conversation turns.

Do not automatically import or execute unreviewed third-party skill instructions.
Acceptance criteria
- [ ] Animate submits a real video request when allowed.
- [ ] The selected image is attached.
- [ ] Video artifacts render correctly.
- [ ] Video downloads work.
- [ ] Video allowance is enforced.
- [ ] Video generation is disabled when unavailable.
- [ ] All six skills influence generation instructions correctly.
- [ ] No additional model is called without permission.
PHASE 36 — COMPLETE SYSTEM TESTING, SECURITY AND DEPLOYMENT
Priority: Critical
Estimated duration: 2–3 hours
36.1 Authentication verification
Verify the existing authentication implementation.
Google login
- New user registration.
- Existing user login.
- OAuth cancellation.
- Correct production redirect.
- Verified identity.
- Session persistence.
- Admin role recognition.
Gmail OTP authentication
- Six-digit OTP.
- Five-minute expiration.
- Five-attempt maximum.
- 60-second resend cooldown.
- Single-use consumption.
- Secure keyed digest storage.
- Previous OTP invalidated after resend.
- Concurrent verification protection.
- Email delivery failure handling.
- No secret values in logs.
Session verification
- Encrypted HTTP-only JWT cookie.
- Redis session registry.
- PostgreSQL session-version check.
- Single-device logout.
- Log out everywhere.
- Suspended account rejection.
- Revoked session rejection.
- Secure production cookies.
- Appropriate origin validation.
Never expose Redis tokens or session secrets.
36.2 Settings verification
Verify:
- Update display name.
- Save theme preference.
- Light mode.
- Dark mode.
- System mode.
- Correct verified email display.
- User allowance display.
- Logout.
- Global logout.
- Account deletion if supported.
Implement missing essential account-deletion functionality using the existing settings visual language.

Require recent authentication and explicit confirmation before destructive account operations.

Use test accounts for verification.

Do not delete genuine user accounts or production data during testing.
36.3 Database integrity
Review:
- Foreign keys.
- Ownership checks.
- Unique constraints.
- Ticket reservation consistency.
- Generation status transitions.
- Soft-delete and permanent-delete behaviour.
- Project associations.
- Duplicate media records.
- Indexes for common lookup patterns.
- Database connection pooling.
All schema modifications must be migration-based and preserve existing data.

Prefer an isolated Neon development branch or test database when available.

Do not run destructive schema pushes or production reset operations.

Do not remove existing user information.
36.4 Automated unit tests
Preserve the seven existing tests.

Add meaningful tests covering:
Agent SDK
- Successful image artifact mapping.
- Video artifact mapping.
- Text-only response.
- Pending question.
- Approval rejection.
- Missing artifact.
- Provider error.
- Snapshot replacement.
- Duplicate response events.
- Reconnection.
Credit lifecycle
- Insufficient image allowance.
- Insufficient video allowance.
- Positive budget with exhausted daily spending.
- Unlimited request prevention.
- Concurrent reservation.
- Successful completion.
- Confirmed failure.
- Simulated generation.
- Duplicate finalisation.
- Uncertain provider acknowledgement.
User and admin behaviour
- Invalid ownership.
- Revoked session.
- Suspended user.
- Unauthorized admin operation.
- Last-super-admin protection.
- Duplicate credit grant.
Storage
- Unsupported media.
- Corrupted upload.
- Expired media.
- Cross-user asset access.
- Failed project save.
- Duplicate project association.
Use mocked provider responses for automated generation tests.

Do not spend real fal credits through repeated unit-test execution.
36.5 End-to-end browser tests
Introduce focused Playwright tests where feasible.

Test these actual user journeys:
Test	Expected result
Landing page	Renders without runtime errors
Sign in	Opens authentication
Successful login	Opens Studio
Create chat	Creates an owned conversation
Submit prompt	Starts generation
Refresh during generation	Restores existing request
Upload image	Shows reference
Edit image	Creates linked result
Compare	Correct original and edited images
Save project	Asset persists
Reopen project	Media remains accessible
Skills	Prefills composer
Animate	Respects video availability
Settings	Persists changes
Logout	Protected pages become inaccessible
Non-admin	Cannot access administration


Use test-only provider fixtures for repeatable browser coverage, and separately verify real SDK integration when permitted.

Never expose a production authentication bypass.
36.6 Load testing
The application should handle bursts of 10–100 requests gracefully.

Test authorised local or staging infrastructure.

Use k6 or an equivalent lightweight testing tool.
Test scenarios
Scenario	Volume
Concurrent project reads	10
Concurrent project reads	50
Concurrent project reads	100
Concurrent history reads	50
Duplicate logical generation request	100
Multiple users reserving tickets	20
Concurrent OTP attempts	Controlled test fixtures
Rate-limit threshold	Controlled burst


For generation load tests, replace the external provider with a test adapter.

Do not issue 100 real paid model generations.

Record:
- Successful requests.
- Expected rate-limit responses.
- Unexpected failures.
- Average response time.
- P95 response time.
- Duplicate records.
- Incorrect ticket deductions.
- Database connection failures.
Do not claim capacity that has not been measured.
36.7 Production readiness
Run the existing project checks:
- pnpm lint
- pnpm typecheck
- pnpm test
- pnpm build
Run all checks against the final corrected codebase.

Verify:
- No unresolved TypeScript errors.
- No unexpected ESLint errors.
- No production build failures.
- No missing imports.
- No broken application routes.
- No exposed secrets.
- No accidental committed environment files.
- No unresolved database schema mismatches.
- No hydration errors on important pages.
- No unnecessary debug logs.
- No broken navigation.
Check the installed Next.js documentation for any relevant build or runtime changes.

Do not perform unrelated framework upgrades.
36.8 Environment configuration
Review .env.example and .env.local.

Verify that the example file covers the actual variables used by the application.

Potential configuration categories include:
Category	Environment variables
Application	APP_URL, AUTH_URL
Authentication	AUTH_SECRET
Google	AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET
Administration	SUPER_ADMIN_EMAIL
Database	DATABASE_URL, DIRECT_DATABASE_URL
Redis	UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
Storage	Existing Upstash Blob configuration
Email	SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_APP_PASSWORD, EMAIL_FROM
OTP	OTP_HMAC_SECRET
AI	FAL_KEY, FAL_BILLING_KEY
Budget	AI_DAILY_BUDGET_USD
Concurrency	MAX_CONCURRENT_GENERATIONS
Provider management	PROVIDER_ENCRYPTION_KEY if implemented
Demonstration	Explicit simulation configuration if required


Follow existing naming conventions where they differ.

Do not introduce unused environment variables.

Do not print existing secret values.

Ensure .env.local is ignored and .env.example contains only safe placeholders.
36.9 Deployment verification
Prepare the application for Vercel.

Verify:
- Production Node.js compatibility.
- Correct environment variables.
- Neon pooled connection.
- Upstash Redis connectivity.
- Private Blob storage.
- Google OAuth redirect.
- Gmail OTP delivery.
- Agent SDK availability.
- Streaming compatibility.
- Function execution limits.
- Upload transport limits.
- Generation recovery after server interruption.
- Production cookie settings.
- Public landing-page accessibility.
- Reviewer access.
- Disabled public access to administration.
Use existing authorised deployment workflows.

Do not force-push, rewrite Git history or modify production credentials.

Do not claim that deployment succeeded unless the deployed application has actually been verified.
PHASE 37 — DOCUMENTATION, FINAL REVIEW AND SUBMISSION PREPARATION
Priority: Critical
Estimated duration: 1–1.5 hours
37.1 Update README
Rewrite the existing README where necessary.

At the top, clearly include:
1. Version 1 — What actually shipped.
2. Version 2 — What comes next, in priority order.
The README must include:
- Project introduction.
- Product problem.
- Primary user journey.
- Live application URL.
- Demo video URL when available.
- Reviewer access instructions.
- Real Agent SDK integration explanation.
- Supported generation types.
- Supported editing capabilities.
- Architecture overview.
- Technology stack.
- Local development requirements.
- Installation instructions.
- Environment variable names.
- Database migration instructions.
- Authentication setup.
- fal Agent key setup.
- Storage setup.
- Testing instructions.
- Deployment guidance.
- Known limitations.
- Architectural trade-offs.
- Future improvements.
Do not include credentials.

Do not describe simulated functionality as live generation.

Do not list unfinished functionality under shipped features.
37.2 Update the one-page engineering write-up
Review:

docs/one-page-writeup.md

Keep it concise enough for a single page.

Use plain, natural language.

Cover:
Version 1
What was actually implemented and verified.
User problem
Users want to create and refine media without repeatedly starting over or losing previous work.
Product decisions
Explain why Velora prioritises:
- Conversational creation.
- Explicit references.
- Non-destructive editing.
- Generation recovery.
- Project saving.
- Limited reviewer allowances.
Engineering decisions
Explain:
- Why the official fal Agent SDK was used.
- Why PostgreSQL stores durable records.
- Why Redis handles temporary coordination.
- Why provider response identifiers are persisted.
- How duplicate submissions are handled.
- How generation spending is controlled.
Version 2
Include only genuine remaining improvements.
What was learned
Write about actual implementation challenges and solutions, especially:
- The difference between direct fal model execution and agent orchestration.
- SDK response recovery.
- Handling uncertain generation outcomes.
- Managing provider limitations.
- Balancing scope against time.
Do not invent achievements, test results or lessons.
37.3 Update the landing-page content accuracy
Preserve every existing visual component.

Review the text in components/landing/landing-data.ts.

Correct inaccurate statements about:
- Video generation.
- Image editing.
- Generation recovery.
- Free usage.
- Permanent storage.
- Available models.
- Project functionality.
- Generation allowances.
If an operation is budget-dependent, explain that accurately.

Do not add excessive warnings to the landing page.

Keep copy concise and consistent with the existing design.
37.4 Prepare the demonstration walkthrough
Create a short internal demonstration checklist.

Target duration: 3–5 minutes.
Suggested recording sequence
Time	Demonstration
00:00–00:20	Velora introduction and landing page
00:20–00:40	Authentication and Studio
00:40–01:20	Real Agent SDK image generation
01:20–01:45	Refresh recovery
01:45–02:20	Image reference editing
02:20–02:40	Before-and-after comparison
02:40–03:10	Video generation if funded
03:10–03:30	Save and reopen a project
03:30–03:50	Skills and account usage
03:50–04:20	Architecture and trade-offs


If video generation remains unavailable, replace that segment with an actual agent clarification, alternative image refinement or generation recovery example.

Never use simulated media as a genuine live AI result.

Hide private email addresses, keys, tokens, OTP values and real administrative information.

Do not record or send anything externally unless explicitly instructed.
37.5 Update Veeshree memory
Update:
- docs/memory/current-state.md
- docs/memory/tasks.md
- docs/memory/rejected.md where applicable.
- Relevant decision records.
Record:
- Completed phases.
- Corrected SDK architecture.
- Verified tests.
- Remaining limitations.
- External integration blockers.
- Production deployment status.
- Demo preparation status.
- Actual release readiness.
Do not mark the application release-ready while a mandatory assignment requirement is still unverified.
7. Final release acceptance checklist
The application must satisfy these criteria before being considered complete.
Assignment compliance
- [ ] Uses the official fal Agent SDK.
- [ ] A real user can submit a prompt.
- [ ] A real agent processes that prompt.
- [ ] A real generated image or video is returned.
- [ ] The generated result is visible in the conversation.
- [ ] Follow-up instructions preserve context.
- [ ] No simulated output is misrepresented.
- [ ] V1 and V2 lists are accurate.
Product functionality
- [ ] Google authentication works.
- [ ] Gmail OTP authentication works.
- [ ] Session persistence works.
- [ ] Image upload works.
- [ ] Reference editing works.
- [ ] Comparison works.
- [ ] Downloads work.
- [ ] Conversation history works.
- [ ] Project saving works.
- [ ] Refresh recovery works.
- [ ] Creative skills work.
- [ ] Admin credit allocation works.
- [ ] Video functionality is verified or accurately disabled.
Reliability
- [ ] No duplicate paid generations on refresh.
- [ ] No duplicate ticket deductions.
- [ ] No negative ticket balances.
- [ ] No simulated generation consumes a real ticket.
- [ ] Spending restrictions are enforced.
- [ ] Rate limits are enforced.
- [ ] Unknown provider costs remain marked unknown.
- [ ] Provider errors are handled gracefully.
- [ ] A failed upload preserves the user's prompt.
Security and privacy
- [ ] API keys remain server-only.
- [ ] JWT cookies are protected.
- [ ] Suspended users cannot generate.
- [ ] Users cannot access another user's projects.
- [ ] Users cannot access another user's private media.
- [ ] Normal users cannot access administrative APIs.
- [ ] No secrets appear in the Git repository.
- [ ] No private information appears in public documentation.
Engineering
- [ ] Lint passes.
- [ ] TypeScript passes.
- [ ] Unit tests pass.
- [ ] Production build passes.
- [ ] Important browser workflows have been checked.
- [ ] Database integrity has been verified.
- [ ] Existing UI/UX is visually preserved.
- [ ] Git status contains only intended modifications.
Submission
- [ ] README is complete.
- [ ] One-page write-up is complete.
- [ ] Repository access is verified.
- [ ] Live URL is verified if included.
- [ ] Reviewer access instructions are correct.
- [ ] Reviewer allowances are available if funded.
- [ ] Demo checklist is prepared.
- [ ] Known limitations are documented.
8. Execution strategy and time management
Work through phases 31–37 in priority order.

Do not spend unnecessary time on optional functionality while mandatory requirements remain incomplete.
Recommended time allocation
Phase	Task	Time
31	Genuine Agent SDK integration	2.5 hours
32	Live generation verification	1 hour
33	Reference editing and persistence	1.5 hours
34	Budget and credit corrections	2 hours
35	Video and skills	1 hour
36	Testing and deployment	2.5 hours
37	Documentation and handoff	1 hour
Total		11.5 hours


These are time-boxed estimates. Do not claim completion when the allocated time expires.
Cut order if time becomes limited
1. Automatic provider switching.
2. Advanced provider management.
3. Detailed usage charts.
4. Additional native skill imports.
5. Advanced administrative settings.
6. Additional video model support.
7. Full-scale load-testing automation.
Never sacrifice:
- Genuine Agent SDK integration.
- Real media generation.
- User ownership checks.
- Credential protection.
- Basic generation recovery.
- Cost protection.
- Functional existing UI.
- Accurate documentation.
- Final build verification.
9. Autonomous working instructions
Proceed through the authorised implementation phases without repeatedly requesting routine decisions.

After every phase, provide a short progress report containing:
- What was discovered.
- What was corrected.
- Files changed.
- Tests performed.
- Tests passed.
- Remaining issues.
- Next action.
If an external dependency blocks one phase:
- Clearly identify the blocker.
- Continue independent work.
- Preserve existing functionality.
- Return to the blocked phase when possible.
- Do not fabricate successful integration results.
Seek explicit user involvement when required for:
- Purchasing fal credits.
- Providing missing credentials.
- Completing account authentication.
- Destructive database operations.
- Changing payment settings.
- Sending the assignment externally.
Do not overwrite unrelated user changes.

Do not delete working features.

Do not force-push.

Do not expose sensitive data.

Keep changes understandable and maintainable because the developer must explain the implementation during an interview.
10. Required final report
At the end of implementation, produce an honest final audit with the following structure.
Area	Status	Evidence	Remaining issue
Agent SDK integration			
Real image generation			
Agent conversations			
Image editing			
Video generation			
Media persistence			
Credit accounting			
Spending enforcement			
Authentication			
Administration			
Rate limiting			
Unit tests			
Browser testing			
Production build			
Deployment			
README			
Write-up			
Submission readiness			


Use the following status categories:
- Verified — implemented and tested successfully.
- Implemented, unverified — completed in code but awaiting external verification.
- Blocked — dependent on credentials, funding or external services.
- Deferred — deliberately moved to V2.
- Failed — tested unsuccessfully and still requiring correction.
Conclude with:
1. Whether the application satisfies the original assignment.
2. Whether it is safe to demonstrate.
3. Whether it is ready for submission.
4. Any remaining action required from the developer.
5. A list of all modified files.
6. Exact available test results.
7. Any known technical limitations.
Do not declare success simply because the application compiles. The mandatory success condition is a working, genuine fal Agent SDK creative experience.
END OF MASTER IMPLEMENTATION PROMPT
What you should prepare while the AI works
There are a few things you can prepare independently to minimise delays.
Item	Your action
fal Agent key	Check the Agent permission filter in your dashboard
fal billing key	Create a separate billing-capable key if available
fal balance	Verify whether your account permits Agent SDK generation
Google OAuth	Confirm production redirect configuration
Gmail	Confirm App Password and OTP delivery
Upstash	Confirm Redis and Blob credentials
Neon	Confirm database connectivity
Vercel	Confirm production environment variables
Reviewer access	Prepare limited generation allowances


Keep all credentials private.