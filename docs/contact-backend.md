# Contact backend and release gate

The contact stage implements a bounded JSON validator, a testable Lambda
handler, SES delivery adapter, static form and opt-in HTTP API infrastructure.
The default build contains no enquiry form and the default Terraform
configuration creates no contact resources.

Use `bash scripts/packageContact.sh` after installing locked dependencies to
produce the reviewable Lambda zip. No upload or deployment is performed.
The Lambda relies on the runtime-provided SES v3 SDK; verify the version and
consider bundling a locked dependency before release.

The contact configuration requires a versioned artifact, approved sender,
recipient and exact website origin. The IAM role restricts SES to that sender
identity and recipient. No request bodies are logged; Lambda log retention is
14 days. The API limits aggregate request rates and Lambda concurrency. Origin
validation is not a bot defence. Direct API abuse, quota/cost alarms and
additional bot protection must be assessed and tested before activation.

Before enabling the form or provisioning the backend:

1. Verify SES sender, recipient, sandbox status and delivery behaviour.
2. Approve the data controller, privacy notice, retention/deletion process
   and acknowledgement copy. No collection in preview.
3. Review the reviewed artifact and Terraform plan; verify origin routing,
   throttling, abuse handling and costs.
4. Test with synthetic details only before authorising live enquiries.
5. Obtain explicit approval for infrastructure and release.

Do not publish an endpoint, collect enquiries or apply Terraform without
approval. See the production deployment stage for same-origin API routing.
