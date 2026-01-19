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

async function Home(props: {
  searchParams: Promise<{
    q: string
  }>
}) {
  const searchParams = await props.searchParams

  await connectDb()

  const session = await auth()
  if (!session) redirect("/login")

  // --- FIX USER ---
  const rawUser = await User.findById(session.user.id).lean()
  if (!rawUser) redirect("/login")

  const user = {
    ...rawUser,
    _id: rawUser._id.toString(),
    createdAt: rawUser.createdAt?.toISOString?.() || null,
    updatedAt: rawUser.updatedAt?.toISOString?.() || null,
  }

  const inComplete =
    !user.mobile || !user.role || (!user.mobile && user.role === "user")

  if (inComplete) {
    return <EditRoleMobile />
  }

  let groceryList: IGrocery[] = []

  // --- FIX GROCERIES ---
  if (user.role === "user") {
    let groceries: any[] = []

    if (searchParams.q) {
      groceries = await Grocery.find({
        $or: [
          { name: { $regex: searchParams.q || "", $options: "i" } },
          { category: { $regex: searchParams.q || "", $options: "i" } },
        ],
      }).lean()
    } else {
      groceries = await Grocery.find({}).lean()
    }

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

      {user.role === "user" ? (
        <UserDashboard groceryList={groceryList} />
      ) : user.role === "admin" ? (
        <AdminDashboard />
      ) : (
        <DeliveryBoy />
      )}

      <Footer />
    </>
  )
}

export default Home
