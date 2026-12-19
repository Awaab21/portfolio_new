import { MongoClient } from 'mongodb';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ink_portfolio';

// Reuse one connection across hot reloads in dev and across requests in prod.
const g = globalThis;
g._inkMongo = g._inkMongo || { promise: null, indexed: false };

export async function getDb() {
  if (!g._inkMongo.promise) {
    g._inkMongo.promise = new MongoClient(uri, { serverSelectionTimeoutMS: 4000 })
      .connect()
      .catch((e) => { g._inkMongo.promise = null; throw e; });
  }
  const client = await g._inkMongo.promise;
  return client.db(); // database name comes from MONGODB_URI (ink_portfolio)
}

export async function messagesCollection() {
  const col = (await getDb()).collection('messages');
  if (!g._inkMongo.indexed) {
    await col.createIndex({ createdAt: -1 });
    await col.createIndex({ status: 1 });
    g._inkMongo.indexed = true;
  }
  return col;
}
