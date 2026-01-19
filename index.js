const MongoClient = require("mongodb").MongoClient;

const MONGO_URL = process.env.MONGO_URL || "mongodb://localhost:27017/?replicaSet=rs0&directConnection=true";
const DB_NAME = "testdb";
const COLLECTION_NAME = "test_collection";

let changeStream = null;
let db = null;
let client = null;

function log(message, data = null) {
  const timestamp = new Date().toISOString();
  if (data) {
    console.log(`[${timestamp}] ${message}`, JSON.stringify(data, null, 2));
  } else {
    console.log(`[${timestamp}] ${message}`);
  }
}

async function connectToMongo() {
  log("Attempting to connect to MongoDB...");

  try {
    client = await MongoClient.connect(MONGO_URL);

    log("Connected to MongoDB successfully");
    db = client.db(DB_NAME);

    const collection = db.collection(COLLECTION_NAME);
    await collection.insertOne({ init: true, timestamp: new Date() });
    log("Collection initialized");

    return client;
  } catch (error) {
    log("Failed to connect to MongoDB:", error);
    throw error;
  }
}

function setupChangeStream() {
  log("Setting up change stream...");

  const collection = db.collection(COLLECTION_NAME);
  changeStream = collection.watch();

  log("Change stream created, attaching event listeners...");

  changeStream.on("change", (change) => {
    log("Change stream event received:", change);
  });

  changeStream.on("close", () => {
    log("⚫️ CLOSE EVENT TRIGGERED - This is what we are testing!");
    log("Change stream has been closed");
  });

  changeStream.on("end", () => {
    log("🟡 END EVENT TRIGGERED");
    log("Change stream has ended");
  });

  changeStream.on("error", (error) => {
    log("🔴 ERROR EVENT TRIGGERED:", error);
  });

  log("Listeners ready!");
}

function setupInsertRoutine() {
  setInterval(async () => {
    try {
      const collection = db.collection(COLLECTION_NAME);
      await collection.insertOne({ init: true, timestamp: new Date() });
    } catch (e) {
      log("could not insert");
    }
  }, 1000);
}

process.on("SIGINT", async () => {
  log("Received SIGINT signal, shutting down gracefully...");

  if (changeStream) {
    log("Closing change stream...");
    await changeStream.close();
  }

  if (client) {
    log("Closing MongoDB connection...");
    await client.close();
  }

  log("Shutdown complete");
  process.exit(0);
});

async function main() {
  const driverVersion = require("mongodb/package.json").version;
  log("MongoDB Driver Version: " + driverVersion);
  log("Node.js Version: " + process.version);

  try {
    await connectToMongo();
    setupChangeStream();
    setupInsertRoutine();

    log("Service is running. Press Ctrl+C to stop.");
  } catch (error) {
    log("Fatal error:", error);
    process.exit(1);
  }
}

main();
