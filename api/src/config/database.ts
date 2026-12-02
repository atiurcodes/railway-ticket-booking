import { MongoClient } from 'mongodb';
import 'dotenv/config'

const client = new MongoClient(`mongodb://${process.env.DB_USER}:${process.env.DB_PASSWORD}@ac-tpwxbxf-shard-00-00.izzfbpk.mongodb.net:27017,ac-tpwxbxf-shard-00-01.izzfbpk.mongodb.net:27017,ac-tpwxbxf-shard-00-02.izzfbpk.mongodb.net:27017/?ssl=true&replicaSet=atlas-zvay3j-shard-0&authSource=admin`);

export const db = client.db('railwayDB');

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}