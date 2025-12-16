import { IResolvers } from "@graphql-tools/utils";
import { addCar, buyCar, getCars, getCarById } from "../collections/productsCarsStore";
import { createUser, validateUser } from "../collections/usersCarsStore";
import { signToken } from "../auth";
import { CarUser } from "../types";
import { getDB } from "../db/mongo";
import { ObjectId } from "mongodb";
import { COLLECTION_PRODUCTS } from "../utils";

export const resolvers: IResolvers = {
    Query: {
        //cars lo llamas como quieras 
        cars: async (_, { page, size }) => {
            return await getCars(page, size);
        },

        //car lo llamas como quieras 
        car_id: async (_, { _id }) => {
            return await getCarById(_id);
        },

        me: async (_, __, { user }) => {
            if(!user) throw new Error ("Logeate o na de na");
            return {
                _id: user._id.toString(),
                ...user
            }
        }
    },
    
    // ---------- MUTACIONES (ESCRITURA) ----------
    Mutation: {
        addCar: async (_, { brand, model, year, price }, { user }) => {
            if(!user) throw new Error("Tienes que estar logeado para crear coche");
            return await addCar(brand, model, year, price);
        },

        buyCar: async (_, { carId }, { user }) => {
            if(!user) throw new Error("You must be logged in to buy clothes");
            return await buyCar(carId, user._id.toString());
        },

        register: async (_, { email, password }) => {
            const userId = await createUser(email, password);
            return signToken(userId);
        },

        login: async (_, { email, password }) => {
            const user = await validateUser(email, password);
            if(!user) throw new Error("Invalid credentials");
            return signToken(user._id.toString());
        }
    },

    // ---------- RESOLVER DE CAMPO (ENCADENAMIENTO) ----------
    // Esto es encadenamiento, porque tienes usuario y te muestra su ropa
    User: {
        // garage porque es el atributo que vas a tratar en el schema de type user en el encadenamiento 
        garage: async (parent: CarUser) => {
            const db = getDB();
            const listaDeIdsDeCoches = parent.garage;

            if(!listaDeIdsDeCoches) return [];

            const objectIds = listaDeIdsDeCoches.map((id) => new ObjectId(id));

            return db.collection(COLLECTION_PRODUCTS).find({ 
                _id: { $in: objectIds }  
            }).toArray(); 
        }
    }
}