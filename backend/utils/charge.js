// charge = ₹50 + ₹20 × weightKg; ×1.5 for express; rounded to nearest rupee
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * Number(weightKg);
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}

function generateTrackingId() {
  const rand = Math.floor(1000 + Math.random() * 9000); // 4 random digits
  return `SP${Date.now()}${rand}`;
}

module.exports = { calculateCharge, generateTrackingId };
