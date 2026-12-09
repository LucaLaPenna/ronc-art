# Contact backend implementation and release gate

This stage begins with a strict, independently tested enquiry payload validator.
It accepts only name, email, message and explicit consent, rejects unexpected
fields and enforces a byte limit before parsing. Validation is necessary but not
sufficient for safe public enquiry handling.

No public form endpoint is enabled and no actual enquiries are collected by this
commit. Before enabling an endpoint, implement and verify:

1. A narrowly scoped AWS Lambda integration with SES SendEmail permissions
   restricted to verified sender and approved recipient identities.
2. A request size limit, content type check, abuse throttling, bot controls,
   origin policy and server side validation using this module.
3. Generic client errors without reflecting submitted values. Do not log
   names, addresses, messages or full request bodies.
4. Explicit consent copy, a final privacy notice, retention policy and
   deletion process approved by the business owner.
5. Integration and abuse tests, infrastructure plan review, SES sandbox exit
   where needed and explicit deployment approval.

Do not publish an endpoint, collect enquiries or provision AWS resources
without the required approvals.
