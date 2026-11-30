// Native Node.js fetch test

async function testSOS() {
  console.log('Sending test SOS trigger to http://localhost:5005/api/sos/trigger ...');
  try {
    const res = await fetch('http://localhost:5005/api/sos/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'STUDENT-8941',
        user_name: 'Aanya Sharma',
        location_name: 'Library Rear Pathway (Test)',
        latitude: 13.1332,
        longitude: 77.5670,
        target_phone: process.env.GREENAPI_PHONE || '+919876543210',
      }),
    });
    const data = await res.json();
    console.log('API Response:', JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error calling SOS endpoint:', err);
  }
}

testSOS();
