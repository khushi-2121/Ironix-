const mongoose = require('mongoose');

let listenersAttached = false;

const connectDB = async (mongoUri) => {
  try {
    mongoose.set('strictQuery', true);

    if (!listenersAttached) {
      mongoose.connection.on('error', (err) => {
        console.error('[MongoDB] Runtime connection error:', err.message);
      });
      mongoose.connection.on('disconnected', () => {
        console.warn('[MongoDB] Connection disconnected.');
      });
      listenersAttached = true;
    }

    const conn = await mongoose.connect(mongoUri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 8000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    // Never log the full mongoUri to avoid exposing Atlas credentials
    console.error(`[MongoDB] Connection failed: ${error.message}`);
    throw error;
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
