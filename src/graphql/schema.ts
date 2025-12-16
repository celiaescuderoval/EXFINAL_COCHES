import { gql } from "apollo-server";

/*
  IMPORTANTE:
  - NO cambiar nombres ni tipos.
  - Hay PAGINACIÓN en getCars(page, limit).
  - Hay 1 ENCADENAMIENTO: User.garage (NO es cars en Query).
  - En Mongo, User.garage guardará IDs (strings). En GraphQL debe devolver objetos Car.
  - Si garage está vacío => debe devolver [] (no petar).
*/
export const typeDefs = gql`
  type User {
    _id: ID!
    email: String!
    garage: [Car!]!  
  }

  type Car {
    _id: ID!
    brand: String!
    model: String!
    year: Int!
    price: Float!
  }

  type Query {
    me: User
    cars(page: Int!, size: Int!): [Car!]!
    car_id (_id: ID!): Car
  }

  type Mutation {
    register(email: String!, password: String!): String!
    login(email: String!, password: String!): String!

    addCar(brand: String!, model: String!, year: Int!, price: Float!): Car!
    buyCar(carId: ID!): User!
  }
`;
