# SES and contact readiness

For the step-by-step owner setup, see
[delivering enquiries to the info mailbox](enquiry-email-setup.md).

Enquiries stay disabled in `release-approval.json`. The backend remains absent
when Terraform `contact` is null. Creating the backend makes its API endpoint
reachable even while CloudFront is disabled: obtain separate approval before
applying contact configuration. An Origin check is not authentication and can
be forged by a non-browser client. API throttling and reserved concurrency bound
load but do not replace an abuse response plan.

## Private configuration

In `production`, add environment secrets `SES_SENDER_EMAIL` and
`SES_RECIPIENT_EMAIL`. Do not put real addresses in Terraform examples. Set
`TF_PRODUCTION_CONFIG_JSON` to `{}` for no contact backend, or privately add:

```json
{
  "contact": {
    "artifact_bucket": "ronc-art-artifacts-REPLACE_ACCOUNT_ID",
    "artifact_key": "contact/REVIEWED_SHA.zip",
    "artifact_version": "REVIEWED_S3_VERSION_ID"
  }
}
```

The plan generator injects the two protected addresses and the approved origin
`https://ronc-art.co.uk`. It rejects missing addresses and foreign/unversioned
artifact settings. Emails and Lambda environment variables still exist in state
and plans; keep both private. The CI `contact-lambda` artifact contains code only.

The artifact bucket is a separately approved prerequisite: same account,
`eu-west-2`, versioned, private, encrypted and TLS-only. Package with
`bash scripts/packageContact.sh` from the reviewed SHA, review the archive, then
upload in a separately authorised operator session. Record the immutable S3
version and package checksum privately. No bucket or upload is created here.
The package uses the Node Lambda runtime's SES SDK; verify the deployed runtime
and successful import/send during acceptance rather than assuming packaging
alone proves delivery.

## Required evidence before enabling enquiries

- Verify the sender **email identity** in `eu-west-2`, matching the current IAM
  identity ARN. The policy uses the full sender address; domain-only identity
  authorisation needs a separately reviewed policy change. Do not widen it to
  `identity/*` to work around a failure.
- Check SES sending status, quotas and sandbox status in that region. Sandbox
  delivery requires a verified recipient too. Production access does not remove
  sender verification. The customer's address is Reply-To, never From or an
  arbitrary destination.
- Prefer authenticated domain mail (DKIM and an agreed DMARC/SPF arrangement).
  Export existing DNS and seek separate approval for every verification record;
  preserve current mail delivery. No DNS automation or identity creation is
  included in these PRs.
- Send synthetic enquiries in an approved test window. Confirm mailbox receipt,
  Reply-To, reply behaviour, retry/error response, invalid input, honeypot,
  direct API misuse, throttling and recovery from SES failure. A 202 response
  means SES accepted the send, not that the recipient received it.
- Agree bounce/complaint monitoring, quota/cost alerts, operational ownership,
  abuse shutoff and data retention. Lambda logs retain 14 days; the application
  does not log enquiry contents. Mailbox retention is a separate policy.
- Approve privacy wording and processing/retention before collecting real data.
  Only then approve `enquiriesApproved` in a reviewed release change, verify the
  matching backend and run the gated production release.

Emergency response: turn the frontend enquiry gate off and publish through the
approved release process. Existing open pages and direct API calls can still
send; backend disabling requires a separately approved infrastructure change.
Do not delete the contact state or widen SES permissions as a workaround.

See [SES sandbox and production access](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).
