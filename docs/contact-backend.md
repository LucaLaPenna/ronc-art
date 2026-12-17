# Contact backend and release gate

The contact stage implements a bounded JSON validator, a testable Lambda
handler, SES delivery adapter, static form and opt-in HTTP API infrastructure.
The default build contains no enquiry form and the default Terraform
configuration creates no contact resources.

## Field validation

`src/lib/contactFieldRules.ts` holds the email and phone rules. The browser
form uses them to show a message under each problem field, and the Lambda
runs the same rules through `validateEnquiry`, so requests that skip the page
are rejected with `400`. Phone numbers must be UK numbers (`07…`, `01…`,
`02…`, `+44…`, `+44 (0)…` or `0044…`, with optional spaces, hyphens or
brackets). Email addresses need a dotted domain with a top-level domain of at
least two letters.

Changing these rules changes the Lambda code, so a release alone only updates
the browser side. To update the Lambda, repeat steps 3 and 4 of
[enquiry email setup](enquiry-email-setup.md): package and upload a new
`contact/<commit sha>.zip`, then update `TF_PRODUCTION_CONFIG_JSON` with the
new key and S3 version ID before publishing the release.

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
