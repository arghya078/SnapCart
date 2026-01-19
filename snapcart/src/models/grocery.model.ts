import mongoose from "mongoose";

export interface IGrocery {
  _id?: mongoose.Types.ObjectId
  name: string
  category: string
  price: string
  unit: string      // pack size (e.g. "500 ml", "1 kg")
  image: string
  createdAt?: Date
  updatedAt?: Date
}

const grocerySchema = new mongoose.Schema<IGrocery>({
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

  // ✅ pack size stored here directly
  unit: {
    type: String,
    required: true,
  },

  image: {
    type: String,
    required: true,
  },
}, {
  timestamps: true,
})

const Grocery =
  mongoose.models.Grocery || mongoose.model("Grocery", grocerySchema)

export default Grocery
