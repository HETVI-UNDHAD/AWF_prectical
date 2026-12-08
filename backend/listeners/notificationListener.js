const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - ${trackingId} to ${destinationCity} (${email})`
    );
    setTimeout(() => {
      try {
        console.log(`[NOTIFY] done ${new Date().toISOString()} - ${trackingId}`);
      } catch (err) {
        console.error('[NOTIFY] error:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error:', err.message);
  }
});
