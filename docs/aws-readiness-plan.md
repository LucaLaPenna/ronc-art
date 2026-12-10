# AWS readiness implementation plan

Continue the agreed AWS/Terraform architecture with seven small stacked PRs.
Each targets its predecessor; review and integrate in order. Retarget and refresh
checks after merging an ancestor. Do not enable auto-merge.

1. Audit public exposure, fork boundaries, local-file ignores and review ownership.
2. Move deployment identifiers to environment secrets; fail closed on missing or
   mismatched targets and restrict delivery to this repository's main branch.
3. Document account, OIDC and state bootstrap, separate keys and recovery.
4. Add disabled-by-default, main-only infrastructure planning with a separate
   protected environment, private temporary results and no apply capability.
5. Connect protected contact/SES plan inputs and document verification and abuse
   controls without creating identities or changing DNS.
6. Update production deployment/rollback guidance and retain all content gates.
7. Record domain, launch evidence and unresolved operational decisions.

Validate workflow changes with Actionlint/Zizmor and the existing CI suite;
Terraform with fmt, backend-free init and validate. Add dependency-free tests for
configuration rejection and workflow security boundaries. Run release guard
tests locally and all five CI workflows on every PR. Preserve critical-finding
and secret-blocking policy. Never publish Terraform plans or configuration.

No merge, resource provisioning, environment configuration, live deployment or
DNS changes are authorised by this implementation. Account choice, private plan
review, SES delivery evidence, content approval and domain arrangements remain
launch decisions. Missing settings access must be reported, not guessed.
