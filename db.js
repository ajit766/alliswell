/**
 * db.js — MongoDB abstraction layer for TreeTag.
 *
 * All exported functions follow the KTF (Key True/False) return convention:
 *   Success: { KTF: true,  JsonData: <result> }  or  { KTF: true, SuccessText: <message> }
 *   Failure: { KTF: false, KReason: <error message> }
 *
 * The database connection is cached across calls (important for serverless
 * environments like Vercel where the Node process may be reused between requests).
 */

import { MongoClient } from 'mongodb';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const uri = process.env.MONGODB_URI;
let cachedClient = null;
let cachedDb = null;

async function getDb() {
  if (cachedDb) return cachedDb;
  const client = new MongoClient(uri);
  cachedClient = await client.connect();
  cachedDb = cachedClient.db();
  return cachedDb;
}

async function getCollection(tableName) {
  const db = await getDb();
  return db.collection(tableName);
}

async function getNextPk(tableName) {
  const db = await getDb();
  const result = await db.collection('counters').findOneAndUpdate(
    { _id: tableName },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return result.seq;
}

// --- Read helpers ---

async function readAll(tableName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = data;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readByPk(tableName, pk) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const doc = await col.findOne({ pk: Number(pk) }, { projection: { _id: 0 } });
    if (!doc) {
      LocalReturnData.KReason = `No Data Found with Pk:${pk}`;
      return LocalReturnData;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = doc;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readColumnsAsArray(tableName, columns) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = data.map(element => {
      let row = [];
      columns.forEach(col => row.push(element[col]));
      return row;
    });
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readColumns(tableName, columns) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = data.map(element => {
      let obj = {};
      columns.forEach(c => obj[c] = element[c]);
      return obj;
    });
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readSingleColumn(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = data.map(element => element[columnName]);
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readSetSingleColumn(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = [...new Set(data.map(element => element[columnName]))];
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readKeyCount(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    const countsMap = {};
    for (const row of data) {
      const key = row[columnName];
      countsMap[key] = (countsMap[key] || 0) + 1;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = countsMap;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function readMaxRow(tableName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const doc = await col.findOne({}, { sort: { pk: -1 }, projection: { _id: 0 } });
    if (!doc) {
      LocalReturnData.KReason = `${tableName} has no data.`;
      return LocalReturnData;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = doc;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

// --- Insert helpers ---

async function insertOne(tableName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    const doc = { ...data, pk: MaxPk };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertOneNoPk(tableName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    await col.insertOne({ ...data });
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertOneWithTS(tableName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    const doc = { ...data, pk: MaxPk, ServerInsertedTimeStamp: new Date() };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertBulk(tableName, dataArray) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const insertedPKs = [];
    const docs = [];
    for (const item of dataArray) {
      const pk = await getNextPk(tableName);
      docs.push({ ...item, pk });
      insertedPKs.push(pk);
    }
    await col.insertMany(docs);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted ${insertedPKs.length} items with PKs [${insertedPKs.join(", ")}] into ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Exception occurred during insertion.`;
  }
  return LocalReturnObject;
}

async function insertWithDefaults(tableName, requestBody) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    let defaultData = {};
    requestBody.map(item => { defaultData[item] = {}; });
    const doc = { ...defaultData, pk: MaxPk, ServerInsertedTimeStamp: new Date() };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertOnlyDefaults(tableName) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    const doc = { pk: MaxPk, ServerInsertedTimeStamp: new Date() };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} into ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertReturnPk(tableName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    const doc = { ...data, pk: MaxPk };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = MaxPk;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

async function insertSchemaOnly(tableName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const MaxPk = await getNextPk(tableName);
    const doc = { ...data, pk: MaxPk };
    await col.insertOne(doc);
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error inserting into ${tableName}.`;
  }
  return LocalReturnObject;
}

// --- Delete helper ---

async function deleteByPk(tableName, pk) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const result = await col.deleteOne({ pk: Number(pk) });
    if (result.deletedCount === 0) {
      LocalReturnObject.KReason = `Not found data with pk:${pk}.`;
      return LocalReturnObject;
    }
    LocalReturnObject.KTF = true;
    LocalReturnObject.JsonData = `Deleted successfully with pk:${pk}`;
  } catch (err) {
    LocalReturnObject.KReason = `Error occurred: ${err.message}`;
  }
  return LocalReturnObject;
}

// --- Alter helper ---

async function alterByPk(tableName, pk, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const result = await col.findOneAndUpdate(
      { pk: Number(pk) },
      { $set: data },
      { returnDocument: 'after' }
    );
    if (!result) {
      LocalReturnObject.KReason = `Record not found with pk:'${pk}'.`;
      return LocalReturnObject;
    }
    LocalReturnObject.KTF = true;
    LocalReturnObject.JsonData = `Record updated successfully with pk :'${pk}'.`;
  } catch (err) {
    LocalReturnObject.KReason = `Error: ${err.message}`;
  }
  return LocalReturnObject;
}

// --- SubTable helpers ---

async function subTableInsert(tableName, rowPk, keyName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const row = await col.findOne({ pk: Number(rowPk) });
    if (!row) {
      LocalReturnObject.KReason = `No Row Data ${rowPk}.`;
      return LocalReturnObject;
    }
    if (!Array.isArray(row[keyName])) {
      LocalReturnObject.KReason = `${keyName} Key Not SubTable`;
      return LocalReturnObject;
    }
    const existingPks = row[keyName].map(e => e.pk).filter(e => e !== undefined).map(Number);
    const MaxPk = Math.max(...existingPks, 0) + 1;
    const insertData = { ...data, pk: MaxPk, Fk: rowPk };
    await col.updateOne({ pk: Number(rowPk) }, { $push: { [keyName]: insertData } });
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${keyName} File: ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error: ${err.message}`;
  }
  return LocalReturnObject;
}

async function subTableInsertWithUuIdAndDT(tableName, rowPk, keyName, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const row = await col.findOne({ pk: Number(rowPk) });
    if (!row) {
      LocalReturnObject.KReason = `No Row Data ${rowPk}.`;
      return LocalReturnObject;
    }
    if (!Array.isArray(row[keyName])) {
      LocalReturnObject.KReason = `${keyName} Key Not SubTable`;
      return LocalReturnObject;
    }
    const existingPks = row[keyName].map(e => e.pk).filter(e => e !== undefined).map(Number);
    const MaxPk = Math.max(...existingPks, 0) + 1;
    const insertData = {
      ...data, pk: MaxPk, Fk: rowPk,
      UuId: uuidv4(), DateTime: new Date().toISOString()
    };
    await col.updateOne({ pk: Number(rowPk) }, { $push: { [keyName]: insertData } });
    LocalReturnObject.KTF = true;
    LocalReturnObject.SuccessText = `Inserted pk ${MaxPk} In To ${keyName} File: ${tableName} successfully`;
  } catch (err) {
    LocalReturnObject.KReason = `Error: ${err.message}`;
  }
  return LocalReturnObject;
}

async function subTableRead(tableName, rowPk, keyName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const row = await col.findOne({ pk: Number(rowPk) }, { projection: { _id: 0 } });
    if (!row) {
      LocalReturnData.KReason = `No Row Data ${rowPk}.`;
      return LocalReturnData;
    }
    if (!Array.isArray(row[keyName])) {
      LocalReturnData.KReason = `${keyName} Key Not SubTable`;
      return LocalReturnData;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = row[keyName];
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function subTableDelete(tableName, rowPk, keyName, subPk) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const row = await col.findOne({ pk: Number(rowPk) });
    if (!row) {
      LocalReturnObject.KReason = `No Row Data ${rowPk}.`;
      return LocalReturnObject;
    }
    if (!Array.isArray(row[keyName])) {
      LocalReturnObject.KReason = `${keyName} Key Not SubTable`;
      return LocalReturnObject;
    }
    const subIndex = row[keyName].findIndex(e => e.pk === Number(subPk));
    if (subIndex === -1) {
      LocalReturnObject.KReason = `Not found sub-data with pk:${subPk}.`;
      return LocalReturnObject;
    }
    await col.updateOne(
      { pk: Number(rowPk) },
      { $pull: { [keyName]: { pk: Number(subPk) } } }
    );
    LocalReturnObject.KTF = true;
    LocalReturnObject.JsonData = `Deleted successfully with pk:${subPk}`;
  } catch (err) {
    LocalReturnObject.KReason = `Error occurred: ${err.message}`;
  }
  return LocalReturnObject;
}

async function subTableAlter(tableName, rowPk, keyName, subPk, data) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const row = await col.findOne({ pk: Number(rowPk) });
    if (!row) {
      LocalReturnObject.KReason = `No Row Data ${rowPk}.`;
      return LocalReturnObject;
    }
    if (!Array.isArray(row[keyName])) {
      LocalReturnObject.KReason = `${keyName} Key Not SubTable`;
      return LocalReturnObject;
    }
    const subIndex = row[keyName].findIndex(e => e.pk === Number(subPk));
    if (subIndex === -1) {
      LocalReturnObject.KReason = `Record not found with pk:'${subPk}'.`;
      return LocalReturnObject;
    }
    const updateFields = {};
    for (const [k, v] of Object.entries(data)) {
      updateFields[`${keyName}.${subIndex}.${k}`] = v;
    }
    await col.updateOne({ pk: Number(rowPk) }, { $set: updateFields });
    LocalReturnObject.KTF = true;
    LocalReturnObject.JsonData = `Record updated successfully with pk :'${subPk}'.`;
  } catch (err) {
    LocalReturnObject.KReason = `Error: ${err.message}`;
  }
  return LocalReturnObject;
}

// --- Token helper ---

async function validateToken(tableName, secret) {
  let LocalReturnObject = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const doc = await col.findOne({ Secret: secret });
    if (!doc) return LocalReturnObject;
    LocalReturnObject.KTF = true;
  } catch (err) {
    LocalReturnObject.KReason = `Error validating token.`;
  }
  return LocalReturnObject;
}

// --- Filter helper ---

async function filterRows(tableName, key, value) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    const filtered = data.filter(item => item[key] == value);
    if (filtered.length === 0) {
      LocalReturnData.KReason = `No data found with ${key}: ${value}`;
      return LocalReturnData;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = filtered;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

// --- GroupBy helpers ---

async function groupBySingleColumn(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = data.reduce((acc, item) => {
      const key = item[columnName];
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function groupBySingleColLength(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    const grouped = Object.groupBy(data, item => item[columnName]);
    const result = {};
    for (const prop in grouped) {
      result[prop] = grouped[prop].length;
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = result;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function groupBySetSingleColumn(tableName, columnName) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    const grouped = Object.groupBy(data, item => item[columnName]);
    const filtered = {};
    for (const key of Object.keys(grouped)) {
      filtered[key] = [grouped[key][0]];
    }
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = filtered;
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

async function groupBySum(tableName, columns) {
  let LocalReturnData = { KTF: false };
  try {
    const col = await getCollection(tableName);
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    LocalReturnData.KTF = true;
    LocalReturnData.JsonData = columns.map(column => {
      return data.reduce((acc, curr) => {
        let numericValue = Number(curr[column]);
        if (!isNaN(numericValue)) acc += numericValue;
        return acc;
      }, 0);
    });
  } catch (err) {
    LocalReturnData.KReason = `Error reading ${tableName}.`;
  }
  return LocalReturnData;
}

/**
 * Generates a cryptographically secure UUID v4.
 * Uses Node's built-in crypto.randomUUID() (available since Node 14.17).
 * @returns {string} UUID v4 string, e.g. "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d"
 */
function uuidv4() {
  return randomUUID();
}

export {
  getDb,
  getCollection,
  readAll,
  readByPk,
  readColumnsAsArray,
  readColumns,
  readSingleColumn,
  readSetSingleColumn,
  readKeyCount,
  readMaxRow,
  insertOne,
  insertOneNoPk,
  insertOneWithTS,
  insertBulk,
  insertWithDefaults,
  insertOnlyDefaults,
  insertReturnPk,
  insertSchemaOnly,
  deleteByPk,
  alterByPk,
  subTableInsert,
  subTableInsertWithUuIdAndDT,
  subTableRead,
  subTableDelete,
  subTableAlter,
  validateToken,
  filterRows,
  groupBySingleColumn,
  groupBySingleColLength,
  groupBySetSingleColumn,
  groupBySum
};
