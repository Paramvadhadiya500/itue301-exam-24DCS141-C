const mongoose = require('mongoose');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUSES = [...FLOW, 'cancelled'];

const parcelSchema = new mongoose.Schema(
  {
    trackingId: { type: String, required: true, unique: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
    destinationCity: { type: String, required: [true, 'Destination city is required'], trim: true },
    weightKg: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [0.1, 'Weight must be at least 0.1 kg'],
      max: [30, 'Weight cannot exceed 30 kg'],
    },
    serviceType: {
      type: String,
      enum: { values: ['standard', 'express'], message: 'serviceType must be standard or express' },
      default: 'standard',
    },
    charge: { type: Number, min: [0, 'Charge cannot be negative'] },
    status: { type: String, enum: STATUSES, default: 'booked' },
  },
  { timestamps: true, collection: 'parcels' }
);

// Compound index: fast "my parcels, newest first" queries
parcelSchema.index({ customerId: 1, createdAt: -1 });

const Parcel = mongoose.model('Parcel', parcelSchema);
module.exports = Parcel;
module.exports.FLOW = FLOW;
module.exports.STATUSES = STATUSES;
