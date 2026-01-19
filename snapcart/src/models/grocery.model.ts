import mongoose, { Schema, Types } from "mongoose";

/* 
  This is the DATABASE shape (Mongoose uses ObjectId)
*/
export interface IGroceryDB {
  _id?: Types.ObjectId;
  name: string;
  category: string;
  price: string;
  unit: string;
  image: string;
  createdAt?: Date;
  updatedAt?: Date;
}

/*
  This is the FRONTEND-safe shape (string id)
  Use this in React components
*/
export interface IGrocery {
  _id: string;
  name: string;
  category: string;
  price: string;
  unit: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

const grocerySchema = new Schema<IGroceryDB>(
  {
    name: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      enum: [
        "Fruits & Vegetables",
        "Dairy & Eggs",
        "Rice, Atta & Grains",
        "Snacks & Biscuits",
        "Spices & Masalas",
        "Beverages & Drinks",
        "Personal Care",
        "Household Essentials",
        "Instant & Packaged Food",
        "Baby & Pet Care",
      ],
      required: true,
    },

    price: {
      type: String,
      required: true,
    },

    unit: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const Grocery =
  mongoose.models.Grocery || mongoose.model<IGroceryDB>("Grocery", grocerySchema);

export default Grocery;
