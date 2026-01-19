'use client'
import { getSocket } from '@/lib/socket'
import { RootState } from '@/redux/store'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import LiveMap from './LiveMap'
import DeliveryChat from './DeliveryChat'
import { Loader } from 'lucide-react'
import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

interface ILocation {
  latitude: number
  longitude: number
}

function DeliveryBoyDashboard({ earning }: { earning: number }) {
  const [assignments, setAssignments] = useState<any[]>([])
  const { userData } = useSelector((state: RootState) => state.user)
  const [activeOrder, setActiveOrder] = useState<any>(null)
  const [showOtpBox, setShowOtpBox] = useState(false)
  const [otpError, setOtpError] = useState('')
  const [sendOtpLoading, setSendOtpLoading] = useState(false)
  const [verifyOtpLoading, setVerifyOtpLoading] = useState(false)
  const [otp, setOtp] = useState('')

  const [userLocation, setUserLocation] = useState<ILocation>({
    latitude: 0,
    longitude: 0,
  })
  const [deliveryBoyLocation, setDeliveryBoyLocation] = useState<ILocation>({
    latitude: 0,
    longitude: 0,
  })

  const fetchAssignments = async () => {
    try {
      const result = await axios.get('/api/delivery/get-assignments')
      setAssignments(result.data)
    } catch (error) {
      console.log(error)
    }
  }

  const fetchCurrentOrder = async () => {
    try {
      const result = await axios.get('/api/delivery/current-order')
      if (result.data.active) {
        setActiveOrder(result.data.assignment)
        setUserLocation({
          latitude: result.data.assignment.order.address.latitude,
          longitude: result.data.assignment.order.address.longitude,
        })
      }
    } catch (error) {
      console.log(error)
    }
  }

  // ✅ FIXED GEOLOCATION EFFECT (no TS error anymore)
  useEffect(() => {
    if (!userData?._id) return
    if (!navigator.geolocation) return

    const socket = getSocket()

    const watcher = navigator.geolocation.watchPosition((pos) => {
      const lat = pos.coords.latitude
      const lon = pos.coords.longitude

      setDeliveryBoyLocation({ latitude: lat, longitude: lon })

      socket.emit('update-location', {
        userId: userData._id,
        latitude: lat,
        longitude: lon,
      })
    })

    return () => {
      navigator.geolocation.clearWatch(watcher)
    }
  }, [userData?._id])

  // New assignment listener
  useEffect(() => {
    const socket = getSocket()

    socket.on('new-assignment', (deliveryAssignment) => {
      setAssignments((prev) => [...prev, deliveryAssignment])
    })

    return () => {
      socket.off('new-assignment')
    }
  }, [])

  // Delivery boy live location listener
  useEffect(() => {
    const socket = getSocket()

    socket.on('update-deliveryBoy-location', ({ location }) => {
      setDeliveryBoyLocation({
        latitude: location.coordinates[1],
        longitude: location.coordinates[0],
      })
    })

    return () => {
      socket.off('update-deliveryBoy-location')
    }
  }, [])

  useEffect(() => {
    fetchAssignments()
    fetchCurrentOrder()
  }, [userData])

  const handleAccept = async (id: string) => {
    try {
      await axios.get(`/api/delivery/assignment/${id}/accept-assignment`)
      fetchCurrentOrder()
    } catch (error) {
      console.log(error)
    }
  }

  const sendOtp = async () => {
    setSendOtpLoading(true)
    try {
      await axios.post('/api/delivery/otp/send', {
        orderId: activeOrder.order._id,
      })
      setShowOtpBox(true)
    } catch (err) {
      console.log(err)
    }
    setSendOtpLoading(false)
  }

  const verifyOtp = async () => {
    setVerifyOtpLoading(true)
    try {
      await axios.post('/api/delivery/otp/verify', {
        orderId: activeOrder.order._id,
        otp,
      })
      setActiveOrder(null)
      window.location.reload()
    } catch {
      setOtpError('Otp Verification Error')
    }
    setVerifyOtpLoading(false)
  }

  // EMPTY DASHBOARD
  if (!activeOrder && assignments.length === 0) {
    const todayEarning = [{ name: 'Today', earning, deliveries: earning / 40 }]

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full space-y-4">
          <h2 className="text-2xl font-bold text-center">
            No Active Deliveries 🚛
          </h2>
          <p className="text-gray-500 text-center">
            Stay online to receive new orders
          </p>

          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={todayEarning}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="earning" />
              <Bar dataKey="deliveries" />
            </BarChart>
          </ResponsiveContainer>

          <p className="text-center font-semibold text-green-600">
            ₹{earning} earned today
          </p>
        </div>
      </div>
    )
  }

  // ACTIVE ORDER VIEW
  if (activeOrder) {
    return (
      <div className="min-h-screen bg-gray-50 pt-24 px-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="bg-white p-6 rounded-xl shadow">
            <h1 className="text-xl font-bold text-green-700">
              Active Delivery
            </h1>
            <p className="text-gray-500 text-sm">
              Order #{activeOrder.order._id.slice(-6)}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow overflow-hidden">
              <LiveMap
                userLocation={userLocation}
                deliveryBoyLocation={deliveryBoyLocation}
              />
            </div>

            <div className="bg-white rounded-xl shadow p-4">
              <DeliveryChat
                orderId={activeOrder.order._id}
                deliveryBoyId={userData?._id?.toString()!}
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 space-y-4">
            {!showOtpBox && (
              <button
                onClick={sendOtp}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl"
              >
                {sendOtpLoading ? (
                  <Loader className="animate-spin mx-auto" />
                ) : (
                  'Mark as Delivered'
                )}
              </button>
            )}

            {showOtpBox && (
              <div className="space-y-3">
                <input
                  className="w-full border py-3 rounded-xl text-center"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter OTP"
                />
                <button
                  onClick={verifyOtp}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl"
                >
                  {verifyOtpLoading ? (
                    <Loader className="animate-spin mx-auto" />
                  ) : (
                    'Verify OTP'
                  )}
                </button>
                {otpError && (
                  <p className="text-red-500 text-center">{otpError}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // ASSIGNMENTS LIST
  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-4">
      <div className="max-w-4xl mx-auto space-y-4">
        <h2 className="text-2xl font-bold">Delivery Assignments</h2>

        {assignments.map((a, index) => (
          <div key={index} className="bg-white p-5 rounded-xl shadow space-y-3">
            <div>
              <p className="font-semibold">
                Order #{a?.order._id.slice(-6)}
              </p>
              <p className="text-gray-500 text-sm">
                {a.order.address.fullAddress}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                className="flex-1 bg-green-600 text-white py-2 rounded-lg"
                onClick={() => handleAccept(a._id)}
              >
                Accept
              </button>
              <button className="flex-1 bg-red-600 text-white py-2 rounded-lg">
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default DeliveryBoyDashboard
