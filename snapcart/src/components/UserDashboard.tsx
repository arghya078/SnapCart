'use client'

import React, { useState } from 'react'
import HeroSection from './HeroSection'
import CategorySlider from './CategorySlider'
import GroceryItemCard from './GroceryItemCard'
import { IGrocery } from '@/models/grocery.model'

function UserDashboard({ groceryList }: { groceryList: IGrocery[] }) {

  const [selectedCategory, setSelectedCategory] = useState<string>("")

  const filteredGroceries = selectedCategory
    ? groceryList.filter(item => item.category === selectedCategory)
    : groceryList

  return (
    <>
      <HeroSection />

      {/* Pass category handler */}
      <CategorySlider onSelectCategory={setSelectedCategory} />

      <div className='w-[90%] md:w-[80%] mx-auto mt-10'>
        <h2 className='text-2xl md:text-3xl font-bold text-green-700 mb-6 text-center'>
          Popular Grocery Items
        </h2>

        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6'>
          {filteredGroceries.map((item: any, index: number) => (
            <GroceryItemCard key={index} item={item} />
          ))}
        </div>
      </div>
    </>
  )
}

export default UserDashboard
