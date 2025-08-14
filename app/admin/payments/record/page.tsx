import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import AdminHeader from "@/components/admin-header"
import RecordPaymentForm from "@/components/record-payment-form"

export default async function RecordPaymentPage() {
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

  // Get tenants with their units
  const { data: tenants } = await supabase
    .from("tenants")
    .select(`
      *,
      units (
        id,
        unit_number,
        monthly_rent,
        properties (
          name
        )
      )
    `)
    .eq("status", "active")
    .order("full_name")

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Record Payment</h1>
          <p className="text-gray-600 mt-2">Record a new payment from a tenant</p>
        </div>

        <RecordPaymentForm tenants={tenants || []} />
      </main>
    </div>
  )
}
