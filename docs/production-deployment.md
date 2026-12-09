# Production delivery

This is an inactive deployment design. The production distribution is disabled
by default, its S3 origin is private, and the production OIDC role can publish
only to its own bucket and invalidate its own distribution. No DNS resource is
managed here. A separately approved ACM certificate in us-east-1 can attach
the verified apex domain. The contact route exists only if separately approved
contact infrastructure is configured.

Configure the production GitHub environment to allow only main and require a
reviewer where supported. Set the account, bucket, role and distribution
variables from reviewed Terraform outputs. Do not enable
PRODUCTION_DEPLOYMENT_ENABLED until environment protection, the plan, costs,
content and legal gates are approved. The manual workflow verifies that the
selected commit is on main and that all five main push workflows succeeded.
It builds without AWS credentials; only the environment-gated publish job
can obtain short-lived credentials. The production build command is introduced
by the next rollout stage, so this stage cannot publish by itself.

Rollback: dispatch the same gated workflow with a previously approved main
commit, revalidate the build and invalidate CloudFront. Hashed assets are
uploaded before pages and are retained to protect existing sessions. Review
storage costs and design a safe asset expiry policy before launch. S3 versioning
also allows an authorised operator to recover individual objects. Test both
methods before release; no rollback has yet been exercised.

Review current CloudFront pricing, cache behaviour, HTTPS, API abuse controls,
CSP compatibility and origin permissions in the restricted test process. No
resources have been applied, no distribution is live and no DNS has changed.

The launch stage aligns the CloudFront header with Astro's hash-aware CSP to
avoid blocking legitimate inline build output. Verify headers on actual pages
before approving a public release.
