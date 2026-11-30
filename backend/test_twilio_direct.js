import dotenv from 'dotenv';
dotenv.config({ path: './backend/.env' });
import twilio from 'twilio';

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhone = process.env.TWILIO_PHONE_NUMBER;
const recipientPhone = process.env.EMERGENCY_RECIPIENT_PHONE || '+919876543210';

console.log('Testing Twilio Direct SDK with Account SID:', accountSid);

const client = twilio(accountSid, authToken);

async function runTest() {
  // Test 1: SMS
  try {
    console.log('\n--- 1. Testing SMS ---');
    const smsBody = `Sent from your Twilio trial account - SURAKSHA EMERGENCY SOS: Student distress alert at Campus Gate. Live Map: https://maps.google.com/?q=13.1332,77.5670`;
    const sms = await client.messages.create({
      body: smsBody,
      from: fromPhone,
      to: recipientPhone,
    });
    console.log('SMS Success! SID:', sms.sid, 'Status:', sms.status);
  } catch (err) {
    console.error('SMS Error:', err.message, 'Code:', err.code);
  }

  // Test 2: WhatsApp with plain text body
  try {
    console.log('\n--- 2. Testing WhatsApp ---');
    const wa = await client.messages.create({
      from: 'whatsapp:+14155238886',
      to: `whatsapp:${recipientPhone}`,
      body: '🚨 SURAKSHA EMERGENCY SOS DISTRESS ALERT: Student Aanya Sharma triggered distress at Library Rear Pathway.',
    });
    console.log('WhatsApp Success! SID:', wa.sid, 'Status:', wa.status);
  } catch (err) {
    console.error('WhatsApp Error:', err.message, 'Code:', err.code);
  }
}

runTest();
