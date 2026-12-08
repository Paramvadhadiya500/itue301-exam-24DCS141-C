const NodeCache = require('node-cache');

// Single shared in-memory cache, 60s default TTL
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const HUBS_KEY = 'hubs:all';

module.exports = { cache, HUBS_KEY };
