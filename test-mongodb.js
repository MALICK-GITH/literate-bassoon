const { MongoClient, ServerApiVersion } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGO_URI;

if (!uri) {
  console.error('❌ MONGO_URI manquant. Ajoutez-le dans votre environnement (.env).');
  process.exit(1);
}

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();
    await client.db('admin').command({ ping: 1 });
    console.log('✅ Connexion MongoDB OK (ping réussi).');

    const db = client.db('efoot_tournament');
    const collections = await db.listCollections().toArray();
    console.log('📊 Collections:', collections.map(c => c.name));

    const testCollection = db.collection('__connection_test');
    await testCollection.insertOne({ test: 'connection', date: new Date() });
    await testCollection.deleteMany({ test: 'connection' });
    console.log('✅ Insertion/suppression test réussies.');
  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    process.exitCode = 1;
  } finally {
    await client.close();
    console.log('🔌 Connexion fermée');
  }
}

run();
