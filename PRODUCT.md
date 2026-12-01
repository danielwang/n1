# nebulaONE — Product Knowledge

> Version: 1.0.0 | Updated: 2026-12-01 | Status: working knowledge baseline

## 1. Purpose and instructions for AI agents

Read this document before designing, implementing or modifying N1 features. It describes the product domain, not component specifications or backend contracts. Use it to understand user intent, terminology, feature boundaries and institutional requirements.

- **Documented** means supported by supplied product materials; it does not necessarily mean shipped.
- **Working direction** means discussed in product/design work; verify current requirements before implementation.
- **Proposed** means a recommendation, not an approved feature.
- **Unknown** means inspect the repository or ask the product owner when the answer affects implementation.

Follow current explicit requirements and approved specifications. Inspect existing routes, schemas, APIs, permissions, feature flags, tests and components before changing behaviour. Use DESIGN.md and the existing design system for visual implementation. Do not invent routes, APIs, roles, limits, model availability or security guarantees. Report conflicts rather than silently rewriting product rules. Do not treat a prototype as proof of production functionality.

## 2. Product identity and positioning

- Product: nebulaONE (internal shorthand: N1).
- Company: Cloudforce.
- Website: https://nebulaone.ai/
- Primary domain: institutional AI, particularly higher education.
- Product category: model-agnostic, governed AI gateway.

N1 enables institutions to make AI accessible to their communities while providing tools to create agents, manage knowledge, govern access and monitor usage. It combines everyday AI assistance with institutional administration.

The August 2026 positioning research tested a concept in which N1 is deployed within an institution's Microsoft cloud environment, with institutional control of data, access and governance. Treat this as positioning context, not a verified deployment or compliance contract. Verify actual data flows, retention, hosting and contractual guarantees before making claims.

### Product experience pillars

1. Empower users: make AI approachable and useful for everyday work and learning.
2. Empower creators: enable people to create useful, trusted AI agents without unnecessary complexity.
3. Empower organisations: support governance, security, cost management and insights at scale.

N1 is not merely a single-model chatbot. It serves both AI consumers and the people responsible for providing and governing AI across an institution.

## 3. Personas

The six roles below are documented in the N1 persona sheet. Jobs and design needs are illustrative hypotheses, not validated research findings or permission definitions.

| Persona | Documented role | Illustrative jobs and needs |
|---|---|---|
| Sarah Student | University student; agent user and personal agent creator | Learn concepts, study, analyse material, organise coursework, create personal assistants; needs low-friction guidance and understandable AI |
| Peter Professor | Academic staff; official agent creator | Prepare teaching materials, support students, configure course or institutional assistants; needs reliable knowledge and publishing controls |
| Adam Admin | University IT administrator; N1 administrator and official agent creator | Configure models, access, policies, budgets and agents; needs clear scope, validation and auditability |
| Molly Moderator | University IT staff; agent moderator | Review flagged content and decide appropriate actions; needs neutral language, context and efficient review |
| Cyrus CIO | University CIO; decision maker and analytics consumer | Understand adoption, expenditure, institutional value and risk; needs meaningful trends and clear metrics |
| Amy Engineer | AI developer / AI engineer | Configure and integrate advanced AI capabilities; needs precise technical information and predictable interfaces |

A person can occupy multiple roles. A persona is not an authorization role. Never grant permissions based on persona names or client-side visibility alone.

## 4. Product domain map

The following is a conceptual map, not a route tree or database schema.

```text
nebulaONE
  Everyday AI experience
    ONEchat
    Agents (personal and official)
    Workspaces / Projects
    Courses
    Conversations, files and artifacts
    Memory, voice and notifications
  Agent creation and management
    Instructions, models, knowledge, connections, skills
    Access, publishing and branding
  Institutional administration
    Dashboard, agents, file libraries, connections, skills
    Moderation, agent brands, guidelines
    User management, API access profiles
    Budget, Foundry models, audit logs, instance settings
```

Administrative destinations are documented in the page descriptions. Everyday feature relationships are working context; verify exact navigation, naming and availability in the repository.

## 5. Everyday AI experience

### ONEchat

Working context: ONEchat is the general-purpose conversational AI experience, distinct from a dedicated agent experience. Users can ask questions, provide context and work with AI-generated outputs. Model choices depend on institutional configuration and actual capabilities.

Typical conceptual flow: start or resume conversation → provide prompt and optional context → generate response → review, refine or use output. Preserve conversation context and distinguish user messages, AI responses, tool activity and generated artifacts where supported. Handle streaming, cancellation, failure, retry and unavailable capabilities according to actual APIs.

### Agents

An agent is a configured AI assistant for a purpose. It may combine instructions, a model, knowledge and additional capabilities. Personal and official agents are distinct product concepts.

| Concept | Personal agent | Official agent |
|---|---|---|
| Intended purpose | Individual tasks and reusable personal assistance | Institutional, departmental or teaching use |
| Typical creator | Student or other authorised user | Authorised academic staff or administrator |
| Governance | Subject to institutional controls | Subject to institutional controls and applicable publishing/access processes |

The exact visibility, sharing, ownership, approval and editing rules are unknown here. Do not infer that personal means private by default or official means available to everyone. Verify permissions.

### Workspaces / Projects

Working context: a persistent task-oriented space for related chats, artifacts, knowledge and instructions. Prior design discussions used both Projects and Workspaces; use the current repository's canonical label. Keep workspace context separate from personal memory and institutional knowledge. Verify whether resources are inherited by conversations and how sharing works.

### Courses

Working context: an educational context for course-related AI assistance and resources. A course is conceptually distinct from a general personal workspace. Exact enrolment, educator permissions, LMS integration, resource inheritance and collaboration rules are not established by this document.

### Artifacts and files

Working context: an artifact is an output users may want to inspect, reuse or share separately from a conversation. A file is an input or stored resource; do not assume every file is an artifact. Verify supported artifact types, editing, versioning, export and access rules. Never imply generated code has executed unless it has.

### Memory

Working direction: personal memory may include facts, episodic information and profile summaries. Users should be able to understand and manage saved context, subject to actual capabilities. Distinguish personal memory, conversation history, workspace/course context, uploaded files and institutional knowledge. Verify what persists, how it is retrieved, and what correction or removal actually does. Do not promise deletion from all systems without evidence.

### Voice

Working direction: mobile voice-first interaction with a read-and-talk alternative was explored. Voice style selection and multiple model capabilities were also discussed. Verify the shipped default and supported modalities. Make recording, processing, speaking, interruption, microphone permissions and switching to text understandable. Do not assume all models support audio.

### Notifications

Working direction: distinguish everyday user notifications from operational administration alerts. Examples include agent updates, connection issues, budget thresholds and moderation items. These are illustrative, not confirmed event types. Each notification should explain what changed, why it matters and any useful next action. Verify read/unread state, destinations and delivery channels.

## 6. Agent creation and lifecycle

Documented capabilities include creating, configuring, managing and publishing agents. The following is a conceptual lifecycle, not an approved state machine:

```text
Create → Configure → Validate / preview → Publish → Maintain
```

Working direction: collect an agent name early to support saving a draft; reduce unnecessary steps and reveal optional configuration progressively. An eight-step setup flow was previously explored, not mandated.

Configuration concepts include name, purpose, instructions, model, knowledge sources, connections, skills, branding and access. Verify which fields exist and which are required for draft creation, testing or publishing. Do not invent mandatory fields or approval states. Distinguish saving a draft from publishing changes to users. For existing agents, verify the effect of editing live configuration and whether versions or rollback are supported.

### Multi-agent conversations

Working direction, not confirmed shipped behaviour: calling personal or official agents from ONEchat has been explored. One technical proposal retains the user's selected ONEchat model while invoked agents use their configured models; multiple agents could persist until removed. Suggested prompts on the first turn and only with one active agent were also proposed. These are alternatives requiring confirmation, not requirements. Clarify which agent acts, its context, model, permissions, persistence and how the user directs or removes it. Do not assume that agents can share all conversation data.

## 7. Institutional administration

Documented destinations and purposes (from Page Descriptions for N1):

| Destination | Purpose |
|---|---|
| Dashboard | Overview of agents, AI usage, recent activity, system status and organisational insights |
| Agents | Create, configure, manage and publish agents |
| File Libraries | Organise files, documents and knowledge sources agents can securely use |
| Connections | Connect external applications, services and organisational data sources |
| Skills | Manage reusable capabilities that extend agent tasks |
| Moderation | Review flagged conversations and content and take appropriate action |
| Agent Brands | Manage visual identities that distinguish agents |
| Guidelines | Define organisation-wide instructions, policies and guardrails |
| User Management | Manage users, roles, groups, access and permissions |
| API Access Profiles | Manage profiles controlling API access for users and applications |
| Budget | Set AI spending budgets and monitor usage and costs |
| Foundry Models | Manage available AI models and control access to model choices |
| Audit Logs | Review activity, administrative actions and configuration changes |
| Instance Settings | Configure organisation-wide environment settings |

### Administrative domain distinctions

- A file library provides knowledge; a connection provides access to an external service or data source; a skill provides reusable capabilities. Actual overlap and execution contracts must be verified.
- Agent instructions describe agent behaviour; organisational guidelines describe broader policies and guardrails. Verify precedence and enforcement in the backend.
- Agent branding is distinct from institution-wide branding. Working direction: preserve consistent main navigation while allowing approved agent-level identity.
- A moderation flag is a signal for review, not proof of a violation. Do not assume moderators can see every conversation.
- Budget monitoring is distinct from enforcement. Verify units, currency, period, scope, thresholds and whether limits are hard or advisory.
- Audit logs are distinct from ordinary notifications and analytics. Verify event coverage, retention, access and export support.

## 8. AI models and capabilities

Documented: N1 is model-agnostic, with administrators controlling which models are available. The supplied model overview identifies OpenAI / Azure OpenAI, Anthropic, Microsoft, Meta, DeepSeek and other models available through Microsoft Foundry / Azure AI. This is not an exhaustive or current runtime roster.

Do not hard-code a model list, assume a provider is enabled, or infer capability from a model name. Use verified configuration and capability metadata. Model choice, agent choice and task capability are separate concepts. Text, image, audio, tools and research capabilities may differ by model and deployment.

Working direction: keep model selection discoverable but avoid requiring novice users to understand technical model differences. Capability-first selection and model-selector placement near the composer have been discussed; confirm current decisions. Explain unavailable capabilities and preserve user choice where supported.

## 9. Sharing, collaboration and access

Working context: artifact sharing and project sharing exist in prior product discussions. Collaborative chat and the relationship between Share and Invite are under design exploration.

Conceptually, sharing grants access to content; inviting someone to collaborate may grant participation rights. Do not assume sharing creates a live collaborative session or that all shared content is editable. Verify whether links are snapshots or live resources, whether access is inherited, whether recipients can reshare, and what happens on revocation.

Proposed direction: reuse familiar sharing and permission patterns across resources; consider collaboration within Courses or Workspaces before introducing standalone group messaging. This is not an approved architecture.

For implementation, verify resource ownership, organisation boundaries, recipient eligibility, roles, link scope, expiration, revocation and backend enforcement. Avoid redundant configuration, ambiguous permission labels and accidental public exposure. Never rely on hiding a button for authorization.

## 10. Product principles

The project records these eight principle titles. The interpretations below are concise working paraphrases, not the original full charter.

1. **Design for Real Work** — optimise for meaningful user outcomes rather than feature exposure.
2. **Reduce Before You Add** — remove redundant controls and decisions before introducing more.
3. **Reveal Complexity Progressively** — start with essentials; expose advanced controls when useful.
4. **Guide Attention With Hierarchy** — make the next meaningful action clear.
5. **Make Exploration Safe** — support preview, cancellation, correction and undo where feasible.
6. **Make Governance Actionable** — explain scope, consequences and recovery rather than presenting opaque restrictions.
7. **Borrow Wisely, Never Blindly** — reuse familiar industry patterns when they solve the same user problem.
8. **The Customer Is Not Always Right** — understand the underlying need and validate proposed solutions rather than implementing every request literally.

Additional documented design themes: human goals before AI technology; confidence over cleverness; safe defaults; scale; validation and recovery for bulk operations; clear errors; evidence-informed decisions; accessibility; predictable behaviour; human control over consequential actions; and outcome-based measurement.

## 11. Experience and implementation guardrails

- Separate everyday AI work from administration; do not expose governance complexity to users who do not need it.
- Use responsive chat experiences and touch-friendly controls. Desktop-optimised complex administration is a working direction, not a prohibition on mobile support.
- Preserve existing navigation, component patterns and design tokens. Use DESIGN.md and the actual component library; do not redefine component dimensions or colours here.
- Use one clear primary action per task group where possible. Separate action importance, semantic meaning and control size.
- Support keyboard navigation, meaningful accessible names, visible focus, contrast, screen readers and non-colour status cues. Verify applicable accessibility requirements; do not claim compliance without testing.
- Consider loading, empty, error, success, disabled, permission-denied, partial-failure and recovery states. Prevent duplicate submissions and preserve user input where feasible.
- For AI actions distinguish suggestion, generation and real execution. Show relevant context and allow review or cancellation when supported.
- For consequential actions verify scope and authorization, communicate impact, and provide confirmation or undo appropriate to risk.
- For large datasets use existing pagination, filtering and search patterns; do not assume all data can be loaded at once.
- Do not introduce mock metrics, fake success messages or simulated backend behaviour into production paths.

## 12. Terminology and UI language

Use nebulaONE for the product name and N1 in internal documentation. Use **AI** rather than N1 or nebulaONE when referring to the assistant in everyday end-user UI copy. Preserve established feature names and use sentence case for ordinary labels.

| Prefer | Avoid when unnecessary |
|---|---|
| Agent | Bot / chatbot |
| Instructions | System prompt |
| Files / File Library (as appropriate) | Data assets / repository |
| Connection | Integration endpoint |
| AI usage | Inference consumption |
| Cost | Token expenditure |
| Organisation | Tenant (except technical contexts) |
| Save changes | OK / Confirm |

Voice: clear, calm, helpful, human, direct and trustworthy. Adapt tone to the task and audience. Technical terms are acceptable for engineers and administrators when they improve precision. Use action-specific button labels, meaningful empty states and errors that explain what happened, why and what to do next. Avoid hype and unsupported certainty. Use locale-aware dates, currency and numbers; audit records need unambiguous timestamps.

## 13. Market research and strategic context

Source: Cloudforce Name & Positioning Test Research Report, August 2026, Equation Research. Survey fielded July 2026, n=150 higher-education decision makers/influencers open to Microsoft Azure or Microsoft 365. The sample is not representative of all students or all institutions; findings are decision-maker perceptions, not product usage telemetry.

| Finding | Reported result |
|---|---:|
| Privacy controls / data ownership ranked first or second in platform selection | 37% |
| Speed and ease of deployment | 27% |
| Total cost / per-seat pricing | 25% |
| AI literacy / upskilling | 22% |
| Faculty and student experience | 20% |
| Ongoing AI literacy support rated extremely important | 63% |
| Choice of LLMs ranked first or second | 9% |
| Agent marketplace ranked first or second | 5% |
| No-code agent builder ranked first or second | 3% |

See report pp. 3, 12–14 for methodology and measures. The report recommends retaining Cloudforce as the corporate umbrella and nebulaONE as the product layer, with explicit privacy, control and equity messaging (p. 5). Sovereign SaaS and Embedded SaaS both received 86% top-two-box appeal (p. 29); naming was still recommended for further testing. Do not treat either term as a finalized architecture or brand decision.

Product implications (inferred): prioritize understandable privacy and governance, easy adoption, cost transparency and AI literacy. Model choice and agent creation may be useful capabilities but should not overshadow user outcomes. These survey results do not establish feature-level demand or roadmap priority by themselves.

## 14. Product success measures

Proposed measurement framework, not existing analytics schema or targets:

| Area | Candidate measures |
|---|---|
| Everyday AI | Task completion, time to useful response, return usage, user satisfaction |
| Agent creation | Time to usable agent, draft-to-publish conversion, configuration errors |
| Governance | Time to resolve moderation items, permission errors, administrative task completion |
| Institutional value | Adoption by eligible audience, cost trends, useful outcomes, AI literacy progress |
| Reliability | Generation failures, recovery rate, latency, connection failures |

Define denominators, time windows and privacy constraints before instrumenting. Do not treat prompt counts or agents created alone as proof of value. Avoid collecting sensitive conversation content in analytics unless explicitly authorized and necessary.

## 15. Before implementing a feature

1. Identify the user, job, product area and resource being changed.
2. Determine whether the requirement is documented, a working direction or a new proposal.
3. Inspect the existing implementation and verify data contracts, permissions and feature flags.
4. Reuse established terminology, navigation, components and interaction patterns.
5. Consider context boundaries, persistence, accessibility, errors and recovery.
6. Implement only the requested scope; test relevant user and permission paths.
7. Report assumptions, unresolved questions and any conflicts with current behaviour.

## 16. Source register and maintenance

This file consolidates supplied N1 project materials and prior design discussions as of the update date. Source names below are provenance references, not guaranteed repository paths.

- `personas.pdf` — six documented personas and roles.
- `nebulaONE-description.txt` — model-agnostic gateway and provider ecosystem.
- `Page Descriptions for N1.txt` — administrative destination names and purposes.
- `nebulaONE Product Overview.txt` — draft product philosophy and 20 principles.
- `Convert Design Principles Markdown.txt` — eight principle titles only; original full charter not available in that source.
- `Draft N1 Voice Guidelines.txt` — draft language guidance; later preference for AI in end-user copy takes precedence over older N1 examples.
- `Write Button Guidelines.txt` — button hierarchy, semantics and interaction guidance.
- `CLO_Cloudforce Name and Positioning Test Research Report 8-19-26 1.pdf` — market positioning research.
- N1 product design skill references and prior project discussions — working directions for ONEchat, agents, memory, voice, workspaces, courses, notifications, sharing and mobile.

Maintain this document as a living product reference. Update it when terminology, approved requirements or product boundaries change. Keep implementation contracts in their authoritative specifications and visual tokens in the design system. Do not copy confidential research into a public repository without approval. No live repository or production environment was inspected for this version.
