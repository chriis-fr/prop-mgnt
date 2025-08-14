import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import AdminHeader from "@/components/admin-header"
import AddUnitForm from "@/components/add-unit-form"

export default async function AddUnitPage({ params }: { params: { id: string } }) {
  const supabase = await createClient()

  // Check authentication and role
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: userData } = await supabase.from("users").select("role").eq("email", user.email).single()

  if (userData?.role !== "admin" && userData?.role !== "caretaker") {
    redirect("/tenant")
  }

  // Get property details
  const { data: property } = await supabase.from("properties").select("id, name").eq("id", params.id).single()

  if (!property) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add Unit to {property.name}</h1>
          <p className="text-gray-600 mt-2">Enter unit information and details</p>
        </div>

        <AddUnitForm propertyId={property.id} propertyName={property.name} />
      </main>
    </div>
  )
}
