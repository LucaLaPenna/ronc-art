# Contact backend

The Lambda entry uses the Node.js 22 runtime supplied AWS SDK v3. The handler
validates and bounds input, refuses requests while disabled, checks origin and
returns generic errors without logging enquiry contents. Unit tests inject a
mail sender rather than sending real email. Name, email and phone are required;
the project message is optional. The preview form does not call the endpoint.

Build a reviewable zip with `bash scripts/packageContact.sh` after `npm ci`.
The artifact must be uploaded only through a separately approved release
process. Pin the reviewed artifact version in Terraform. The runtime SDK is
not locked by this package; verify its version and consider bundling a pinned
SDK before live release.

Origin validation is not authentication or bot protection. API throttling is
a coarse limit; verify abuse controls and cost limits before activation.
No actual endpoint or SES resources have been deployed.
