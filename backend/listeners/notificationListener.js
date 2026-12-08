const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const handleParcelBooked = async (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    if (!trackingId) {
      throw new Error('Missing trackingId in parcel-booked payload');
    }

    console.log(
      `[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} destination=${destinationCity} email=${email}`
    );

    await delay(2000);

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} trackingId=${trackingId} email=${email}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} ${err.message}`);
  }
};

parcelEvents.on('parcel-booked', handleParcelBooked);

module.exports = { handleParcelBooked };
