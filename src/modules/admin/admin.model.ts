
import { db } from "../../config/db.ts";
import { ObjectId } from "mongodb";

export interface Manager {
  _id: ObjectId;
  name: string;
  email: string;
  image?: string;
  role: string;
  status?: string;
  createdAt?: Date;
}

const userCollection = db.collection<Manager>("user");

export const getAllManagersFromDB = async () => {
  const managers = await userCollection
    .find({ role: "manager" },
      {
        projection: {
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          status: 1,
          createdAt: 1,
        },
      }
    )
    .toArray();

  return managers;
};


export const updateManagerStatusInDB = async (id: string, status: string) => {
  const result = await userCollection.updateOne(
    {
      _id: new ObjectId(id),
      role: "manager",
    },
    {
      $set: { status },
    }
  );

  return result;
};

// revoke sessions

const sessionCollection = db.collection("session");

export const revokeManagerSessionsFromDB = async (id: string) => {
  const result = await sessionCollection.deleteMany({
    userId: new ObjectId(id),
  });

  return result;
};
