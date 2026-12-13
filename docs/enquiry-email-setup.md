# Delivering enquiries to the info mailbox

The website form already has everything it needs in code: the browser posts to
`/api/enquiries`, CloudFront routes that path to the contact Lambda, and the
Lambda sends a plain-text email through Amazon SES. The customer's address is
set as Reply-To, so replying from the mailbox answers the customer directly.
The subject carries a unique reference made from the UK date and time plus
two random characters, for example
`Enquiry RA-261213-0929-K7 from Jane Smith`.

What remains is configuration that only the owner can do. Nothing below is
automated, and each step follows the approvals in
[SES and contact readiness](ses-production-readiness.md).

## 1. Verify the addresses in SES (eu-west-2, London)

1. In the AWS console, open **Amazon SES** in **Europe (London) eu-west-2**.
2. Under **Identities → Create identity**, choose **Email address** and enter
   the sender. The simplest choice is the info address itself
   (`Info@ronc-art.co.uk`), so one verification covers sender and recipient.
3. Open the verification email in the info mailbox and click the link.
4. If you choose a different sender, verify the recipient as well.

The account can stay in the SES sandbox: the sandbox only restricts sending to
verified recipients, and enquiries only ever go to the verified info address.
Its daily limit (200 emails) is far above expected volume.

Optional, but recommended so enquiries do not land in spam: also create a
**Domain** identity for `ronc-art.co.uk` with Easy DKIM, and add the three
CNAME records SES shows at 123 Reg. Export the current DNS first and leave the
existing MX and mail records untouched.

## 2. Upload the reviewed Lambda package

From the reviewed main commit, run `npm ci` then
`bash scripts/packageContact.sh`, and upload `build/contact.zip` to the private,
versioned `ronc-art-artifacts-<account id>` bucket as
`contact/<commit sha>.zip`. Note the S3 **version ID** of the upload.

## 3. Add the production environment secrets in GitHub

In **Settings → Environments → production → Environment secrets**:

| Secret                      | Value                                                 |
| --------------------------- | ----------------------------------------------------- |
| `SES_SENDER_EMAIL`          | the verified sender from step 1                       |
| `SES_RECIPIENT_EMAIL`       | `Info@ronc-art.co.uk`                                 |
| `TF_PRODUCTION_CONFIG_JSON` | the `contact` block below, plus any existing settings |

```json
{
  "contact": {
    "artifact_bucket": "ronc-art-artifacts-<account id>",
    "artifact_key": "contact/<commit sha>.zip",
    "artifact_version": "<S3 version ID>"
  }
}
```

Keep any existing `production_certificate_arn` key in the same JSON object.

## 4. Turn the form on and release

1. In a reviewed pull request, set `enquiriesApproved` to `true` in
   `release-approval.json` once privacy wording and retention are agreed.
2. Publish a new GitHub release as described in
   [production delivery](production-deployment.md). Approve the
   **production-infrastructure** plan: it should add the contact Lambda,
   API and CloudFront `/api/enquiries` route.
3. Send a test enquiry with made-up details and confirm it arrives in the info
   mailbox, that Reply-To is the test address and that replying works.

To switch enquiries off quickly, set `enquiriesApproved` back to `false` and
publish a release; the direct call and email details on the page remain.

## Spam protection

The form includes a hidden honeypot field. Submissions that fill it get the
normal "received" response but are never emailed. API throttling (1 request a
second, burst of 2) and Lambda concurrency of 2 bound cost and volume.
