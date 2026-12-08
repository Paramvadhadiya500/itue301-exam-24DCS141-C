const Hub = require('../models/Hub');
const AppError = require('../utils/AppError');
const { cache, HUBS_KEY } = require('../utils/cache');

// GET /api/v1/hubs  (cached for 60s with node-cache)
async function listHubs(req, res) {
  const cached = cache.get(HUBS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, count: cached.length, data: cached });
  }
  const hubs = await Hub.find().sort({ city: 1 }).lean();
  cache.set(HUBS_KEY, hubs); // TTL 60s (stdTTL)
  res.set('X-Cache', 'MISS');
  res.json({ success: true, count: hubs.length, data: hubs });
}

// PATCH /api/v1/hubs/:id  (agent) toggles isOperational and invalidates the cache
async function toggleHub(req, res) {
  const hub = await Hub.findById(req.params.id);
  if (!hub) throw new AppError('Hub not found', 404);

  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(HUBS_KEY); // next GET /hubs will be a MISS

  res.json({ success: true, message: `Hub is now ${hub.isOperational ? 'operational' : 'closed'}`, data: hub });
}

module.exports = { listHubs, toggleHub };
