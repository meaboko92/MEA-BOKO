# MEA BOKO SUPER APP — Master Platform Architecture

## Product decision

Build one MEA BOKO Super App with a single platform shell and a catalog of independently maintained business modules. A user should experience one brand, one navigation system and one account, while each module keeps its own domain boundaries, permissions and data ownership.

## Master platform services

- **Identity and access:** one sign-in entry point; role- and module-scoped permissions; optional multi-factor authentication for privileged accounts.
- **Module directory:** searchable catalog with module owner, lifecycle status, supported platforms and launch route.
- **Central AI gateway:** one orchestrator for specialist agents. Each agent receives only the minimum permissions and data needed for its task. External actions require explicit approval.
- **Shared platform services:** notifications, localization, file handling, audit events, analytics and support.
- **Integration gateway:** server-side connectors for GitHub, Supabase, Make, Telegram, social channels and approved payment providers. Secrets stay server-side.
- **Administration:** one master dashboard with separate division administrators and audit trails.

## Application divisions

| Division | Module | Boundary / first deliverable |
|---|---|---|
| Agriculture | MEA GEBERE | Agricultural products, farmer and supplier discovery |
| Coffee | MEA BOKO COFFEE / COFDEE | Separate app, repository and database; connect only through an approved API |
| Commerce | MEA BOKO MARKET | General business listings and buyer/seller discovery |
| Property and equipment | MEA SELL & RENT | Separate listing and inquiry workflows |
| Shopping | MEA SHOPPING | Shops, groceries, boutiques and delivery requests |
| Mobility | MEA RIDE | Mobility, delivery and logistics discovery |
| Careers | MEA JOBS | Job listings and employer applications |
| Education | MEA LEARN | Courses, export education and skills training |
| Professional network | MEAGRAM | Professional profiles, networking and community |
| Payments | MEAPAY | Provider-hosted payment integrations; no card secrets stored by the app |
| Mining | MEA MINING | Mining-sector directory and business inquiries |
| Creator tools | MEA CREATOR | Creator, podcast and promotion workflows |
| Video | MEA SHORTS & REELS | Short-form media publishing workflow |
| Social operations | SOCIAL MEDIA DEPARTMENT | Approved social account and content operations |
| Worship | MEA WORSHIP | Faith and community resources with appropriate moderation |
| Music and performance | SINGERZONE | Artist profiles and performance content |
| Sports | MEA SPORTS CLUB | Clubs, events and community updates |
| Women's services | MEA WOMEN | Service directory, learning and community resources |
| Men's services | MEA MEN | Service directory, learning and community resources |
| Creative | MEA CREATIVE STUDIO | Brand-aligned design and campaign production |
| Engineering | MEA DEVELOPER STUDIO | Project planning, development briefs and release management |
| Awards | MEA CREATIVE AWARDS | Award categories, submissions and review workflow |
| Global trade | MEA EXPORTER & IMPORTER DIRECTORY | Opt-in business profiles and trade inquiries |
| Product discovery | MEA GLOBAL PRODUCT FINDER | Product and supplier discovery with map-based browsing |
| Marketing intelligence | MEA MARKETING DATABASE | Consent-based business and campaign records |
| Business profiles | MEA BUSINESS LEADERS DATABASE | Public or consented professional profiles only |
| Agreements | MEA BOKO AGREEMENTS | Drafts and approval workflow; legal signing requires separate verification and review |
| Language | MEA BOKO LANGUAGE AI | Translation and multilingual business communication |
| Product planning | MEA BOKO PRODUCT BUILDER AI | Product concepts, specifications and MVP plans |
| Collections | MEA BOKO PAYMENT REMINDERS | Draft reminders with human approval |
| Media production | MEA BOKO VIDEO STUDIO | Video project planning and editing handoff |

## Data and integration rules

1. A module owns its business records and exposes only documented APIs.
2. Modules do not read another module's database directly.
3. Shared identity does not mean shared unrestricted access.
4. All privileged actions are authenticated, authorized and audit logged.
5. Payment credentials, AI keys, bot tokens and OAuth secrets must never be placed in browser code or committed to Git.
6. COFDEE remains independent. No schema migration, repository merge or database consolidation is allowed.
7. Global directories must use public or explicitly consented business information; do not collect private wealth, identity or contact data.
8. Use sandbox environments and test transactions before any payment launch.

## Delivery sequence

### Phase 1 — Unified shell and catalog
- Responsive master navigation and module directory.
- Master admin entry and module lifecycle labels.
- Shared design system: deep navy, gold and white.
- Preserve current modules and the Developer Studio / Creative Studio work.

### Phase 2 — Core business workflows
- Agriculture, general marketplace, Sell & Rent, jobs, training and trade directory.
- Supplier, buyer and employer profiles with role-based access.
- Inquiry, listing and moderation workflows.

### Phase 3 — Community and media
- MEAGRAM, creator tools, video, sports, worship and community resources.
- Upload moderation, reporting and privacy controls.

### Phase 4 — Central AI and integrations
- Central AI gateway with specialist agents and permission scopes.
- Make and Telegram orchestration, GitHub project workflows and approved social integrations.
- Human approval for publishing, payments, account changes and other consequential actions.

### Phase 5 — Payments and mobile distribution
- Provider-hosted checkout and payment-provider verification.
- Security review, compliance review, observability and incident response.
- PWA and Android/iOS packaging after core workflows pass testing.

## Current implementation status

The repository is a React + Vite foundation. Several module screens exist, while many directory entries are planned modules rather than production services. This catalog does not claim that every module is already functional. Each module must pass its own build, security, data and deployment checks before being marked live.
