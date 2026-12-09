# Ronc Art development standards

## Architecture

Use Astro, strict TypeScript and native scoped CSS. Keep the website static unless a feature genuinely needs a server. Keep the contact backend and Terraform infrastructure separate. No frameworks, database, CMS or dependencies without a clear requirement.

## Readability

- Keep handwritten source files at or below 300 lines, excluding CI/CD workflows and generated files.
- Prefer 50 to 150 lines and small, focused functions.
- Use descriptive filenames and identifiers. Avoid generic helpers and premature abstractions.
- Keep business content in data files, not scattered through components.
- Use shared design tokens and semantic HTML.
- Add comments only where they explain a decision or non-obvious behaviour.

## Brand and content

- Preserve the original R/A logo, lettering and proportions. Remove only the slogan.
- Use black, olive, bronze, stone and ivory. Use serif headings and readable sans-serif body text.
- Write concise British English in Giuseppe's voice.
- Never invent qualifications, services, reviews, photographs of completed work or contact information.
- Do not advertise electrical or plumbing work.
- Use actual project photography with permission. Label development placeholders.

## Security and privacy

- No secrets in Git. Use GitHub OIDC for AWS.
- Do not log enquiry contents or other personal data.
- Do not add trackers, remote fonts or social embeds without assessing privacy implications.
- Target WCAG 2.2 AA; include keyboard navigation and reduced motion.
- Document any data processing, retention and required consent before release.

## Delivery

- Use small pull requests and meaningful commits.
- Run lint, type checks, tests, source length checks and build before merge.
- Commit the dependency lockfile before production use.
- Infrastructure changes require a reviewed plan and explicit approval.
- Do not provision resources, change DNS or publish until authorised and launch gates are complete.
- Update documentation when behaviour changes.
