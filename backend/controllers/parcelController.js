const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const { FLOW } = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const AppError = require('../utils/AppError');
const { calculateCharge, generateTrackingId } = require('../utils/charge');
const parcelEvents = require('../events/parcelEvents');

// POST /api/v1/parcels  (customer)
async function createParcel(req, res) {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  if (!mongoose.isValidObjectId(originHubId)) throw new AppError('Invalid originHubId', 400);
  const hub = await Hub.findById(originHubId);
  if (!hub) throw new AppError('Origin hub does not exist', 400);
  if (!hub.isOperational) throw new AppError(`Origin hub "${hub.name}" is not operational`, 400);

  // Charge is ALWAYS computed on the server; any client-sent charge is ignored
  const charge = calculateCharge(weightKg, serviceType);

  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType,
    charge,
  });

  // Respond immediately: notification work happens in the background
  res.status(201).json({ success: true, message: 'Parcel booked', data: parcel });

  // Response is already sent, so errors here must be caught locally (not passed to errorHandler)
  try {
    const customer = await Customer.findById(req.user.id).lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });
  } catch (err) {
    console.error('[EVENTS] Failed to emit parcel-booked:', err.message);
  }
}

// GET /api/v1/parcels/my  (customer)
async function myParcels(req, res) {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');
  res.json({ success: true, count: parcels.length, data: parcels });
}

// GET /api/v1/parcels  (agent / admin) - all parcels for the agent panel
async function allParcels(req, res) {
  const filter = req.query.status ? { status: req.query.status } : {};
  const parcels = await Parcel.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('originHubId', 'name city');
  res.json({ success: true, count: parcels.length, data: parcels });
}

// GET /api/v1/parcels/track/:trackingId  (public tracking)
async function trackParcel(req, res) {
  const parcel = await Parcel.findOne({ trackingId: req.params.trackingId })
    .select('trackingId destinationCity serviceType status updatedAt originHubId')
    .populate('originHubId', 'name city');
  if (!parcel) throw new AppError('Parcel not found', 404);
  res.json({ success: true, data: parcel });
}

// PATCH /api/v1/parcels/:id/cancel  (owner only, only while "booked")
async function cancelParcel(req, res) {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) throw new AppError('Parcel not found', 404);
  if (parcel.customerId.toString() !== req.user.id)
    throw new AppError('You can only cancel your own parcels', 403);
  if (parcel.status !== 'booked')
    throw new AppError(`Cannot cancel a parcel that is ${parcel.status}`, 400);

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  res.json({ success: true, message: 'Parcel cancelled', data: parcel });
}

// PATCH /api/v1/parcels/:id/status  (agent) - forward-only, one step at a time
async function updateStatus(req, res) {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) throw new AppError('Parcel not found', 404);

  const currentIdx = FLOW.indexOf(parcel.status);
  if (currentIdx === -1) throw new AppError(`Parcel is ${parcel.status}; status cannot change`, 400);
  if (currentIdx === FLOW.length - 1) throw new AppError('Parcel is already delivered', 400);

  // If a target status is sent it must be exactly the next one; otherwise advance by one
  const next = req.body && req.body.status ? req.body.status : FLOW[currentIdx + 1];
  const nextIdx = FLOW.indexOf(next);
  if (nextIdx !== currentIdx + 1) {
    throw new AppError(
      `Invalid transition ${parcel.status} -> ${next}. Allowed next status: ${FLOW[currentIdx + 1]}`,
      400
    );
  }

  parcel.status = next;
  await parcel.save();
  await parcel.populate('originHubId', 'name city');
  res.json({ success: true, message: `Status updated to ${next}`, data: parcel });
}

module.exports = { createParcel, myParcels, allParcels, trackParcel, cancelParcel, updateStatus };
