import { MongoClient } from 'mongodb';
import 'dotenv/config';
const client = new MongoClient(`mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-khznulz-shard-00-00.prdzdmt.mongodb.net:27017,ac-khznulz-shard-00-01.prdzdmt.mongodb.net:27017,ac-khznulz-shard-00-02.prdzdmt.mongodb.net:27017/?ssl=true&replicaSet=atlas-12cy19-shard-0&authSource=admin`);
export async function connectToMongoDB() {
    try {
        await client.connect();
        console.log("You successfully connected to MongoDB!");
        return client;
    }
    catch (err) {
        console.dir(err);
    }
}
export const db = client.db("greenBasketDB");
// Call this only when your application terminates
// export async function disconnectFromMongoDB() {
//   await client.close();
// }
