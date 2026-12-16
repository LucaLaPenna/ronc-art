# Domain and launch evidence

Status: preparation only. No AWS or DNS verification has been performed by this
PR stack. Every item below remains unchecked until evidence is recorded in an
approved private release record. Never put real account details, customer data,
mail addresses or Terraform outputs in this public checklist.

## Domain decision before any DNS change

- [ ] Confirm domain ownership, access and the current authoritative DNS provider.
      The earlier plan refers to 123 Reg; access and present capabilities are unverified.
- [ ] Export the existing zone and record original website targets and TTLs.
      Inventory MX, SPF, DKIM, DMARC, verification and unrelated service records.
      Preserve them. Agree a rollback owner and exact previous values.
- [ ] Decide apex-only versus apex plus `www`. Current Terraform supports only
      `ronc-art.co.uk`; `www` needs an approved alias/certificate/redirect change.
- [ ] Confirm the provider supports apex ALIAS/ANAME or equivalent flattening to
      CloudFront. Do not put a normal CNAME at the zone apex or substitute guessed
      CloudFront IP addresses. If unsupported, agree a DNS arrangement separately.
- [ ] Approve a certificate in `us-east-1` covering every intended CloudFront
      alias. Record validation records privately and approve their addition separately.
      Keep certificate validation records for renewal; verify issued status before use.
- [ ] Review a private launch plan enabling the distribution and attaching the
      approved certificate. Review SES DNS separately. No nameserver migration,
      certificate request or DNS record update is authorised by these PRs.

## Acceptance after separately approved deployment

- [ ] Selected release SHA and successful CI/CD push run on main, review reference,
      config/state versions, private plan findings, apply and publish run evidence.
- [ ] HTTPS certificate and redirect behaviour on all agreed hostnames; no loops,
      wrong certificates, unexpected public aliases or mixed content.
- [ ] Home, services, portfolio, privacy/cookie/legal pages, asset paths and
      navigation on mobile and desktop; unknown routes have the agreed behaviour.
- [ ] Private S3 direct access denied; preview remains restricted. Verify caching
      for HTML versus hashed assets, completed invalidation and old-session assets.
- [ ] CSP and security headers tested on real pages; keyboard, reduced motion,
      screen-reader flow, responsive layout, axe and performance budgets checked.
- [ ] No preview labels, illustrative work, draft legal text, accidental indexing
      restriction, trackers, exposed configuration or enquiry data in build/log output.
- [ ] SES tests use synthetic data only; confirm mailbox receipt, Reply-To,
      validation, failure recovery and abuse response before enabling real enquiries.
- [ ] Budget/quota/error alerts, bounce/complaint ownership, mailbox retention,
      operational contacts and emergency stop steps confirmed privately.
- [ ] Static rollback rehearsed with a retained immutable artifact from a successful release run; S3 recovery,
      infrastructure rollback and DNS restoration ownership agreed separately.

## Open launch blockers and decisions

1. Target AWS account and operator access have not been confirmed in this task.
2. Branch/environment protections cannot be verified through this integration;
   owner evidence is required. Environment secrets and switches are not configured.
3. State bucket, OIDC provider, dedicated planning role, GitHub artifact retention,
   certificates and website resources have not been provisioned or inspected.
4. Private plan review and apply approval, budget/monitoring and recovery evidence
   remain outstanding. CI planning intentionally discards sensitive results.
5. SES identity, sandbox/production status, quotas, mail authentication and delivery
   are unverified; contact remains unapproved. Decide whether initial launch omits it.
6. Real photographs, verified business/contact/social details, legal address,
   privacy/cookie reviews, accessibility approval and release sign-off remain gates
   in `release-approval.json`. Do not infer completion from CI success.
7. Domain/apex handling, optional `www`, certificate and mail-safe DNS plan need
   owner decisions. Rehearsed rollback and live acceptance are still required.

The stack is review-ready source preparation, not authorisation to launch.
