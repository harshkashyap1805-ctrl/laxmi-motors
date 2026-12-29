import mongoose from 'mongoose';
import { env } from './env.js';

let dbMode = 'uninitialized';

export function getDbMode() {
  return dbMode;
}

export async function connectDB() {
  if (!env.MONGODB_URI) {
    if (env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is required in production mode.');
    }
    console.warn('[DB] MONGODB_URI not set. Starting in development in-memory fallback mode.');
    dbMode = 'in-memory-fallback';
    return dbMode;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    dbMode = 'mongodb';
    console.log(`[DB] Connected to MongoDB (${mongoose.connection.name})`);
    return dbMode;
  } catch (err) {
    if (env.NODE_ENV === 'production') {
      throw err;
    }
    console.warn(`[DB] Could not reach MongoDB (${err.message}). Falling back to in-memory dev store.`);
    dbMode = 'in-memory-fallback';
    return dbMode;
  }
}
