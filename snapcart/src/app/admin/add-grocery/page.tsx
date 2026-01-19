'use client'
import { ArrowLeft, Loader, PlusCircle, Upload, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import React, { ChangeEvent, FormEvent, useState } from 'react'
import { motion } from "motion/react"
import Image from 'next/image'
import axios from 'axios'
import { useRouter } from 'next/navigation'

const categories = [
  "Fruits & Vegetables",
  "Dairy & Eggs",
  "Rice, Atta & Grains",
  "Snacks & Biscuits",
  "Spices & Masalas",
  "Beverages & Drinks",
  "Personal Care",
  "Household Essentials",
  "Instant & Packaged Food",
  "Baby & Pet Care"
]

const units = [
  "200 ml", "500 ml", "1 l", "2 l", "5 l",
  "250 g", "500 g", "1 kg", "2 kg", "5 kg",
  "1 piece", "6 piece", "12 piece",
  "1 pack", "3 pack", "5 pack"
]

function AddGrocery() {
  const router = useRouter()

  const [name, setName] = useState("")
  const [category, setCategory] = useState("")
  const [unit, setUnit] = useState("")
  const [price, setPrice] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [preview, setPreview] = useState<string | null>()
  const [backendImage, setBackendImage] = useState<File | null>()

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    setBackendImage(file)
    setPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append("name", name)
      formData.append("category", category)
      formData.append("price", price)
      formData.append("unit", unit)

      if (backendImage) {
        formData.append("image", backendImage)
      }

      const result = await axios.post("/api/admin/add-grocery", formData)
      console.log(result.data)

      setLoading(false)
      setSuccess(true)

      setTimeout(() => {
        router.push("/admin/view-grocery") // change if your route differs
      }, 1500)

    } catch (error) {
      console.log(error)
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-linear-to-br from-green-50 to-white py-16 px-4 relative'>
      <Link href={"/"} className='absolute top-6 left-6 flex items-center gap-2 text-green-700 font-semibold bg-white px-4 py-2 rounded-full shadow-md hover:bg-green-100 hover:shadow-lg transition-all'>
        <ArrowLeft className='w-5 h-5' />
        <span className='hidden md:flex'>Back to home</span>
      </Link>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className='bg-white w-full max-w-2xl shadow-2xl rounded-3xl border border-green-100 p-8 relative'
      >

        {/* SUCCESS OVERLAY – does NOT change layout */}
        {success && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 bg-white/95 rounded-3xl flex flex-col items-center justify-center z-20"
          >
            <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
            <h2 className="text-2xl font-bold text-green-700">Grocery Added!</h2>
            <p className="text-gray-500 mt-2">Redirecting...</p>
          </motion.div>
        )}

        <div className='flex flex-col items-center mb-8'>
          <div className='flex items-center gap-3'>
            <PlusCircle className='text-green-600 w-8 h-8' />
            <h1 className='text-2xl font-bold'>Add Your Grocery</h1>
          </div>
          <p className='text-gray-500 text-sm mt-2 text-center'>
            Fill out the details below to add a new grocery item.
          </p>
        </div>

        <form className='flex flex-col gap-6 w-full' onSubmit={handleSubmit}>

          <div>
            <label className='block text-gray-700 font-medium mb-1'>Grocery Name *</label>
            <input
              type="text"
              placeholder='eg: Milk, Sweets'
              onChange={(e) => setName(e.target.value)}
              value={name}
              className='w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all'
            />
          </div>

          <div>
            <label className='block text-gray-700 font-medium mb-1'>Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className='w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all bg-white'
            >
              <option value="">Select Category</option>
              {categories.map((cat, i) => (
                <option key={i} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className='block text-gray-700 font-medium mb-1'>Price *</label>
            <input
              type="number"
              placeholder='eg. 120'
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className='w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all'
            />
          </div>

          <div>
            <label className='block text-gray-700 font-medium mb-1'>Pack Size *</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className='w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-400 transition-all bg-white'
            >
              <option value="">Select pack size</option>
              {units.map((u, i) => (
                <option key={i} value={u}>{u}</option>
              ))}
            </select>
          </div>

          <div className='flex flex-col sm:flex-row items-center gap-5'>
            <label htmlFor="image" className='cursor-pointer flex items-center justify-center gap-2 bg-green-50 text-green-700 font-semibold border border-green-200 rounded-xl px-6 py-3 hover:bg-green-100 transition-all w-full sm:w-auto'>
              <Upload className='w-5 h-5' /> Upload image
            </label>

            <input type="file" id='image' accept='image/*' hidden onChange={handleImageChange} />

            {preview && (
              <Image
                src={preview}
                width={100}
                height={100}
                alt='preview'
                className='rounded-xl shadow-md border border-gray-200 object-cover'
              />
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            disabled={loading}
            className='mt-4 w-full bg-linear-to-r from-green-500 to-green-700 text-white font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl disabled:opacity-60 transition-all flex items-center justify-center gap-2'
          >
            {loading ? <Loader className='w-5 h-5 animate-spin' /> : "Add Grocery"}
          </motion.button>

        </form>
      </motion.div>
    </div>
  )
}

export default AddGrocery
