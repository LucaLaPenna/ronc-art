/* global process */
import { DynamoDBClient, UpdateItemCommand } from '@aws-sdk/client-dynamodb';
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { createContactHandler } from './contactHandler.js';
import {
  createEnquiryReference,
  createEnquirySubject,
} from './enquiryReference.js';

const client = new SESv2Client({});
const counter = new DynamoDBClient({});
const {
  ENQUIRIES_ENABLED,
  WEBSITE_ORIGIN,
  SENDER_EMAIL,
  RECIPIENT_EMAIL,
  COUNTER_TABLE,
} = process.env;

// Atomically adds one to the single counter item and returns the new value.
// Any failure falls back to a date-time reference so the email still sends.
async function nextEnquiryReference() {
  try {
    const result = await counter.send(
      new UpdateItemCommand({
        TableName: COUNTER_TABLE,
        Key: { id: { S: 'enquiries' } },
        UpdateExpression: 'ADD #last :one',
        ExpressionAttributeNames: { '#last': 'last' },
        ExpressionAttributeValues: { ':one': { N: '1' } },
        ReturnValues: 'UPDATED_NEW',
      }),
    );
    const number = Number(result.Attributes?.last?.N);
    return Number.isSafeInteger(number) ? number : createEnquiryReference();
  } catch {
    return createEnquiryReference();
  }
}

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
                await nextEnquiryReference(),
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
