import { ObjectId } from "mongodb";
import { getDB } from "../db/mongo";
import { COLLECTION_PRODUCTS, COLLECTION_USERS } from "../utils";

export const getCars = async (page?: number, size?: number) => {
  const db = getDB();
  page = page || 1;
  size = size || 10;

  return await db
    .collection(COLLECTION_PRODUCTS)
    .find()
    .skip((page - 1) * size)
    .limit(size)
    .toArray();
};

export const getCarById = async (_id: string) => {
  const db = getDB();
  return await db.collection(COLLECTION_PRODUCTS).findOne({ _id: new ObjectId(_id) });
};

export const addCar = async (brand: string, model: string, year: number, price: number) => {
  const db = getDB();

  const result = await db.collection(COLLECTION_PRODUCTS).insertOne({
    brand,
    model,
    year,
    price,
  });

  return await getCarById(result.insertedId.toString());
};

export const buyCar = async (carId: string, userId: string) => {
    const db = getDB();

    const localUserId = new ObjectId(userId);
    const localCarId = new ObjectId(carId);
    
    const carToAdd = await db.collection(COLLECTION_PRODUCTS).findOne({_id: localCarId});
    if(!carToAdd) throw new Error("Car not found");

    await db.collection(COLLECTION_USERS).updateOne(
        { _id: localUserId }, 
        {
            $addToSet: { garage: carId } 
        }
    );

    const updatedUser = await db.collection(COLLECTION_USERS).findOne({_id: localUserId});
    return updatedUser;
}

