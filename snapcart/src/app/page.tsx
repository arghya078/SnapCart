import { auth } from '@/auth'
import AdminDashboard from '@/components/AdminDashboard'
import DeliveryBoy from '@/components/DeliveryBoy'
import EditRoleMobile from '@/components/EditRoleMobile'
import Footer from '@/components/Footer'
import GeoUpdater from '@/components/GeoUpdater'
import Nav from '@/components/Nav'
import UserDashboard from '@/components/UserDashboard'
import connectDb from '@/lib/db'
import Grocery, { IGrocery } from '@/models/grocery.model'
import User from '@/models/user.model'
import { redirect } from 'next/navigation'
import { Types } from 'mongoose'

type UserRole = 'user' | 'admin' | 'deliveryBoy'

type LeanUser = {
  _id: Types.ObjectId
  name: string
  email: string
  mobile?: string
  role?: UserRole
  createdAt?: Date
  updatedAt?: Date
  [key: string]: any
}

type SafeUser = {
  _id: string
  name: string
  email: string
  mobile?: string
  role: UserRole
  createdAt: string | null
  updatedAt: string | null
}

async function Home(props: {
  searchParams: Promise<{ q?: string }>
}) {
  const searchParams = await props.searchParams

  await connectDb()

  const session = await auth()
  const userId = session?.user?.id
  if (!userId) redirect('/login')

  const rawUser = await User.findById(userId).lean<LeanUser>().exec()
  if (!rawUser) redirect('/login')

  // If role or mobile missing, force profile completion
  if (!rawUser.role || !rawUser.mobile) {
    return <EditRoleMobile />
  }

  // ✅ Now we build a STRICT user that 100% matches IUser
  const user: SafeUser = {
    _id: rawUser._id.toString(),
    name: rawUser.name,
    email: rawUser.email,
    mobile: rawUser.mobile,
    role: rawUser.role, // now guaranteed not undefined
    createdAt: rawUser.createdAt?.toISOString() ?? null,
    updatedAt: rawUser.updatedAt?.toISOString() ?? null,
  }

  let groceryList: IGrocery[] = []

  if (user.role === 'user') {
    const groceries = searchParams?.q
      ? await Grocery.find({
          $or: [
            { name: { $regex: searchParams.q, $options: 'i' } },
            { category: { $regex: searchParams.q, $options: 'i' } },
          ],
        }).lean()
      : await Grocery.find({}).lean()

    groceryList = groceries.map((g: any) => ({
      ...g,
      _id: g._id.toString(),
      createdAt: g.createdAt?.toISOString?.() || null,
      updatedAt: g.updatedAt?.toISOString?.() || null,
    }))
  }

  return (
    <>
      <Nav user={user} />
      <GeoUpdater userId={user._id} />

      {user.role === 'user' ? (
        <UserDashboard groceryList={groceryList} />
      ) : user.role === 'admin' ? (
        <AdminDashboard />
      ) : (
        <DeliveryBoy />
      )}

      <Footer />
    </>
  )
}

export default Home
