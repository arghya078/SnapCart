'use client'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Loader, Package, Pencil, Search, Trash2, X } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { IGrocery } from '@/models/grocery.model'
import Image from 'next/image'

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

function ViewGrocery() {
  const router = useRouter()
  const [groceries, setGroceries] = useState<IGrocery[]>([])
  const [search, setSearch] = useState("")
  const [editing, setEditing] = useState<IGrocery | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [backendImage, setBackendImage] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [filtered, setFiltered] = useState<IGrocery[]>([])

  useEffect(() => {
    const getGroceries = async () => {
      try {
        const result = await axios.get("/api/admin/get-groceries")
        setGroceries(result.data)
        setFiltered(result.data)
      } catch (err) {
        console.log(err)
      }
    }
    getGroceries()
  }, [])

  useEffect(() => {
    if (editing) setImagePreview(editing.image)
  }, [editing])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setBackendImage(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleEdit = async () => {
    if (!editing) return
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append("groceryId", editing._id) // ✅ must be string
      formData.append("name", editing.name)
      formData.append("category", editing.category)
      formData.append("price", String(editing.price))
      formData.append("unit", editing.unit)

      if (backendImage) {
        formData.append("image", backendImage)
      }

      await axios.post("/api/admin/edit-grocery", formData)
      window.location.reload()
    } catch (err) {
      console.log(err)
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!editing) return
    setDeleteLoading(true)

    try {
      await axios.post("/api/admin/delete-grocery", { groceryId: editing._id })
      window.location.reload()
    } catch (err) {
      console.log(err)
    }
    setDeleteLoading(false)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = search.toLowerCase()
    setFiltered(
      groceries.filter(g =>
        g.name.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      )
    )
  }

  return (
    <div className="pt-6 w-[95%] md:w-[85%] mx-auto pb-20">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <button onClick={() => router.push("/")} className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full">
          <ArrowLeft size={16} /> Back
        </button>
        <h1 className="text-2xl font-bold text-green-700 flex items-center gap-2">
          <Package /> Manage Groceries
        </h1>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex bg-white border rounded-full px-5 py-3 shadow max-w-lg mx-auto mb-10">
        <Search className="w-5 text-gray-500 mr-2" />
        <input
          className="w-full outline-none"
          placeholder="Search groceries..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </form>

      {/* Grocery Cards */}
      <div className="space-y-4">
        {filtered.map((g) => (
          <div key={g._id} className="bg-white p-5 rounded-xl shadow flex justify-between items-center gap-6">

            {/* LEFT */}
            <div className="flex gap-5 items-center">
              <div className="relative w-28 h-28 rounded-lg overflow-hidden border">
                <Image src={g.image} alt={g.name} fill className="object-cover" />
              </div>

              <div>
                <h3 className="text-lg font-bold">{g.name}</h3>
                <p className="text-gray-500 text-sm">{g.category}</p>
                <p className="text-green-700 font-semibold mt-1">
                  ₹{g.price} / {g.unit}
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setEditing(g)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Pencil size={14} /> Edit
              </button>

              <button
                onClick={() => {
                  setEditing(g)
                  setTimeout(handleDelete, 0)
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EDIT MODAL */}
      <AnimatePresence>
        {editing && (
          <motion.div className="fixed inset-0 bg-black/50 flex items-center justify-center px-4 z-50">
            <motion.div className="bg-white w-full max-w-2xl rounded-xl p-6 space-y-5">

              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-green-700">Edit Grocery</h2>
                <button onClick={() => setEditing(null)}><X /></button>
              </div>

              {/* Image */}
              <div className="relative h-52 w-full rounded-xl overflow-hidden border">
                {imagePreview && <Image src={imagePreview} alt="preview" fill className="object-cover" />}
                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageUpload} />
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="border p-3 rounded-lg"
                  value={editing.name}
                  onChange={e => setEditing({ ...editing, name: e.target.value })}
                  placeholder="Name"
                />

                <select
                  className="border p-3 rounded-lg"
                  value={editing.category}
                  onChange={e => setEditing({ ...editing, category: e.target.value })}
                >
                  {categories.map(c => <option key={c}>{c}</option>)}
                </select>

                <input
                  className="border p-3 rounded-lg"
                  value={editing.price}
                  onChange={e => setEditing({ ...editing, price: e.target.value })}
                  placeholder="Price"
                />

                <select
                  className="border p-3 rounded-lg"
                  value={editing.unit}
                  onChange={e => setEditing({ ...editing, unit: e.target.value })}
                >
                  {units.map(u => <option key={u}>{u}</option>)}
                </select>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3">
                <button onClick={handleEdit} className="bg-green-600 text-white px-5 py-2 rounded-lg">
                  {loading ? "Saving..." : "Save"}
                </button>
                <button onClick={handleDelete} className="bg-red-600 text-white px-5 py-2 rounded-lg">
                  {deleteLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default ViewGrocery
