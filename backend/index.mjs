/* global process */
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { createContactHandler } from './contactHandler.js';
import {
  createEnquiryReference,
  createEnquirySubject,
} from './enquiryReference.js';

const client = new SESv2Client({});
const { ENQUIRIES_ENABLED, WEBSITE_ORIGIN, SENDER_EMAIL, RECIPIENT_EMAIL } =
  process.env;

export const handler = createContactHandler({
  enabled: ENQUIRIES_ENABLED === 'true' && !!SENDER_EMAIL && !!RECIPIENT_EMAIL,
  origin: WEBSITE_ORIGIN ?? '',
  async send(enquiry) {
    await client.send(
      new SendEmailCommand({
        FromEmailAddress: SENDER_EMAIL,
        Destination: { ToAddresses: [RECIPIENT_EMAIL] },
        ReplyToAddresses: [enquiry.email],
        Content: {
          Simple: {
            Subject: {
              Data: createEnquirySubject(
                createEnquiryReference(),
                enquiry.name,
              ),
              Charset: 'UTF-8',
            },
            Body: {
              Text: {
                Data: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\nPhone: ${enquiry.phone}\n\n${enquiry.message || 'No message provided'}`,
                Charset: 'UTF-8',
              },
            },
          },
        },
      }),
    );
  },
});
