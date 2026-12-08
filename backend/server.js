require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Register event listeners once, at startup
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set in .env');
    await connectDB();
    app.listen(PORT, () => console.log(`[SERVER] SwiftParcel API listening on http://localhost:${PORT}`));
  } catch (err) {
    console.error('[SERVER] Failed to start:', err.message);
    process.exit(1);
  }
})();
