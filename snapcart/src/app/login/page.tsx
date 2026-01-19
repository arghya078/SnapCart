'use client'

import { EyeIcon, EyeOff, Leaf, Loader2, Lock, LogIn, Mail } from 'lucide-react'
import React, { FormEvent, useEffect, useState } from 'react'
import { motion } from "motion/react"
import Image from 'next/image'
import googleImage from "@/assets/google.png"
import { useRouter } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'

function Login() {

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()
  const session = useSession()

  // Auto redirect if already logged in
  useEffect(() => {
    if (session.status === "authenticated") {
      router.push("/")
    }
  }, [session.status, router])

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false, // 🔥 REQUIRED FIX
      })

      if (res?.ok) {
        router.push("/")
      } else {
        setError("Invalid email or password")
      }

    } catch (err) {
      console.error(err)
      setError("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='flex flex-col items-center justify-center min-h-screen px-6 py-10 bg-white relative'>

      <motion.h1
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className='text-4xl font-extrabold text-green-700 mb-2'
      >
        Welcome to Snapcart
      </motion.h1>

      <p className='text-gray-600 mb-8 flex items-center'>
        Login To Snapcart <Leaf className='w-5 h-5 text-green-600' />
      </p>

      <motion.form
        onSubmit={handleLogin}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className='flex flex-col gap-5 w-full max-w-sm'
      >

        {/* Email */}
        <div className='relative'>
          <Mail className='absolute left-3 top-3.5 w-5 h-5 text-gray-400' />
          <input
            type="email"
            placeholder='Your Email'
            className='w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none'
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />
        </div>

        {/* Password */}
        <div className='relative'>
          <Lock className='absolute left-3 top-3.5 w-5 h-5 text-gray-400' />
          <input
            type={showPassword ? "text" : "password"}
            placeholder='Your Password'
            className='w-full border border-gray-300 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:ring-2 focus:ring-green-500 focus:outline-none'
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />
          {showPassword ? (
            <EyeOff className='absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer' onClick={() => setShowPassword(false)} />
          ) : (
            <EyeIcon className='absolute right-3 top-3.5 w-5 h-5 text-gray-500 cursor-pointer' onClick={() => setShowPassword(true)} />
          )}
        </div>

        {/* Error message */}
        {error && (
          <p className='text-red-500 text-sm text-center'>{error}</p>
        )}

        {/* Button */}
        {(() => {
          const formValidation = email !== "" && password !== ""
          return (
            <button
              disabled={!formValidation || loading}
              className={`w-full font-semibold py-3 rounded-xl transition-all duration-200 shadow-md inline-flex items-center justify-center gap-2 ${
                formValidation
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {loading ? <Loader2 className='w-5 h-5 animate-spin' /> : "Login"}
            </button>
          )
        })()}

        <div className='flex items-center gap-2 text-gray-400 text-sm mt-2'>
          <span className='flex-1 h-px bg-gray-200'></span>
          OR
          <span className='flex-1 h-px bg-gray-200'></span>
        </div>

        {/* Google login */}
        <div
          className='w-full flex items-center justify-center gap-3 border border-gray-300 hover:bg-gray-50 py-3 rounded-xl text-gray-700 font-medium transition-all duration-200 cursor-pointer'
          onClick={() => signIn("google", { callbackUrl: "/" })}
        >
          <Image src={googleImage} width={20} height={20} alt='google' />
          Continue with Google
        </div>

      </motion.form>

      <p
        className='cursor-pointer text-gray-600 mt-6 text-sm flex items-center gap-1'
        onClick={() => router.push("/register")}
      >
        Want to create an account ? <LogIn className='w-4 h-4' />
        <span className='text-green-600'> Sign Up</span>
      </p>
    </div>
  )
}

export default Login
