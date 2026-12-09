# Website rollout

Build and review the following stack in order. Each PR targets the previous branch, except the first which targets main. Open implementation PRs ready for review; merge only after complete checks and review are verified. Do not squash merge an earlier PR without coordinating ancestry and retargeting its successor; never force push without approval.

| Stage | Branch                             | Deliverable                                               |
| ----- | ---------------------------------- | --------------------------------------------------------- |
| 01    | `rollout/01-terraform-foundation`  | Terraform state, private storage, validation              |
| 02    | `rollout/02-preview-deployment`    | Restricted HTTPS preview and OIDC delivery                |
| 03    | `rollout/03-mobile-testing`        | Playwright Chromium and WebKit, axe and viewport tests    |
| 04    | `rollout/04-responsive-layout`     | Mobile navigation, layout, typography and contact actions |
| 05    | `rollout/05-homepage`              | Hero, about, services and content                         |
| 06    | `rollout/06-portfolio`             | Project content, galleries and accessible comparisons     |
| 07    | `rollout/07-contact-backend`       | Validated enquiries, SES and abuse controls               |
| 08    | `rollout/08-legal-seo`             | Privacy, cookies, legal details and SEO                   |
| 09    | `rollout/09-production-deployment` | Gated production delivery and rollback                    |
| 10    | `rollout/10-launch-preparation`    | Release checklist, DNS plan and final verification        |

No AWS apply, live deployment, DNS changes or collection of customer details without explicit approval. Preview access must be genuinely restricted; noindex is not authentication. Do not fabricate content. Mobile first, Astro, TypeScript, native CSS. All existing security checks remain mandatory; see docs/security.md for critical-only findings policy. Keep source files under 300 lines. Use only verified dependency lockfiles. Production release is blocked until content, compliance and live verification are approved.
