/**
 * One-time seed script: Loads existing JSON data into MongoDB Atlas.
 * Run: node seed.js
 *
 * Reads from Data/ directory and seeds MongoDB collections.
 * Also sets up the counters collection for auto-increment pk values.
 */

import { MongoClient } from 'mongodb';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Error: MONGODB_URI not set in environment variables.');
  process.exit(1);
}

const DATA_DIR = 'Data';

// All known table names from params.json files across versions
const TABLES = ['Certificates', 'Donors', 'GpsTable', 'GpsCertificatedata', 'TokenTable'];

async function seed() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();

  console.log('Connected to MongoDB Atlas.\n');

  for (const tableName of TABLES) {
    const filePath = path.join(DATA_DIR, `${tableName}.json`);

    if (!fs.existsSync(filePath)) {
      console.log(`[SKIP] ${filePath} not found — creating empty collection "${tableName}"`);
      // Ensure collection exists
      const collections = await db.listCollections({ name: tableName }).toArray();
      if (collections.length === 0) {
        await db.createCollection(tableName);
      }
      // Set counter to 0
      await db.collection('counters').updateOne(
        { _id: tableName },
        { $setOnInsert: { seq: 0 } },
        { upsert: true }
      );
      continue;
    }

    const rawData = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(rawData);

    if (!Array.isArray(data) || data.length === 0) {
      console.log(`[SKIP] ${filePath} is empty or not an array`);
      await db.collection('counters').updateOne(
        { _id: tableName },
        { $setOnInsert: { seq: 0 } },
        { upsert: true }
      );
      continue;
    }

    // Drop existing collection to avoid duplicates on re-run
    try {
      await db.collection(tableName).drop();
    } catch (e) {
      // Collection may not exist yet
    }

    // Insert all documents
    await db.collection(tableName).insertMany(data);

    // Calculate max pk for counter
    const pks = data.map(d => d.pk).filter(pk => pk !== undefined).map(Number);
    const maxPk = pks.length > 0 ? Math.max(...pks) : 0;

    await db.collection('counters').updateOne(
      { _id: tableName },
      { $set: { seq: maxPk } },
      { upsert: true }
    );

    console.log(`[OK] ${tableName}: inserted ${data.length} docs, counter set to ${maxPk}`);
  }

  console.log('\nSeed complete.');
  await client.close();
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
