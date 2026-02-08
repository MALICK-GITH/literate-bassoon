const { MongoClient, ServerApiVersion } = require('mongodb');

// URI avec votre mot de passe KingsAddes2024
const uri = "mongodb+srv://kingsaddes_db_user:KingsAddes2024@cluster0.bmumnx1.mongodb.net/efoot_tournament?retryWrites=true&w=majority";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server
    await client.connect();
    
    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Pinged your deployment. You successfully connected to MongoDB!");
    
    // Test de la base de données efoot_tournament
    const db = client.db("efoot_tournament");
    const collections = await db.listCollections().toArray();
    console.log("📊 Collections dans efoot_tournament:", collections.map(c => c.name));
    
    // Test d'insertion
    const testCollection = db.collection("test");
    await testCollection.insertOne({ test: "connection", date: new Date() });
    console.log("✅ Test d'insertion réussi");
    
    // Nettoyage
    await testCollection.deleteMany({});
    console.log("🧹 Nettoyage terminé");
    
  } finally {
    // Ensures that the client will close when you finish/error
    await client.close();
    console.log("🔌 Connexion fermée");
  }
}

run().catch(console.dir);
