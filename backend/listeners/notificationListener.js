const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulates sending an SMS (2 seconds). Runs after the HTTP response is already sent.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`${new Date().toISOString()} [NOTIFY] start  -> ${trackingId} for ${email} (to ${destinationCity})`);
    await delay(2000);
    console.log(`${new Date().toISOString()} [NOTIFY] done   -> SMS sent for ${trackingId}`);
  } catch (err) {
    // Never let a listener error crash the server
    console.error(`${new Date().toISOString()} [NOTIFY] failed -> ${err.message}`);
  }
});

console.log('[EVENTS] notificationListener registered');
