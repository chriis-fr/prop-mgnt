import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminHeader from "@/components/admin-header"
import AddPropertyForm from "@/components/add-property-form"

export default async function AddPropertyPage() {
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

  // Get caretakers for assignment
  const { data: caretakers } = await supabase
    .from("users")
    .select("id, full_name, email")
    .eq("role", "caretaker")
    .order("full_name")

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Property</h1>
          <p className="text-gray-600 mt-2">Enter property information and details</p>
        </div>

        <AddPropertyForm caretakers={caretakers || []} />
      </main>
    </div>
  )
}
