const SERVICE_TYPES = ['standard', 'express'];

// Validates POST /parcels body BEFORE any database call
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (!originHubId || typeof originHubId !== 'string') errors.push('originHubId is required');
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '')
    errors.push('destinationCity must be a non-empty string');
  if (typeof weightKg !== 'number' || Number.isNaN(weightKg))
    errors.push('weightKg must be a number');
  else if (weightKg < 0.1 || weightKg > 30) errors.push('weightKg must be between 0.1 and 30');
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType))
    errors.push(`serviceType must be one of: ${SERVICE_TYPES.join(', ')}`);

  if (errors.length) {
    return res.status(400).json({ success: false, message: 'Validation failed', errors });
  }
  next();
}
module.exports = validateParcel;
