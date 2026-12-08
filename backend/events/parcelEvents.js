const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// Single shared instance used by controllers (emit) and listeners (on)
const parcelEvents = new ParcelEvents();
module.exports = parcelEvents;
