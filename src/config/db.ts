import { MongoClient } from "mongodb"
import "dotenv/config"

const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-khznulz-shard-00-00.prdzdmt.mongodb.net:27017,ac-khznulz-shard-00-01.prdzdmt.mongodb.net:27017,ac-khznulz-shard-00-02.prdzdmt.mongodb.net:27017/?ssl=true&replicaSet=atlas-12cy19-shard-0&authSource=admin`

const client = new MongoClient(uri)

export const db = client.db("greenBasketDB")

export async function connectToMongoDB() {
  try {
    await client.connect()
    console.log("You successfully connected to MongoDB!")
    return client
  } catch (err) {
    console.error("MongoDB connection failed:", err)
    throw err // error লুকাবে না
  }
}