import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import AdminHeader from "@/components/admin-header"
import MarkPaidForm from "@/components/mark-paid-form"

export default async function MarkPaidPage({ params }: { params: { id: string } }) {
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

  // Get payment details
  const { data: payment } = await supabase
    .from("payments")
    .select(`
      *,
      tenants (
        full_name,
        phone
      ),
      units (
        unit_number,
        properties (
          name
        )
      )
    `)
    .eq("id", params.id)
    .single()

  if (!payment) {
    notFound()
  }

  if (payment.status === "paid") {
    redirect(`/admin/payments/${payment.id}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mark Payment as Paid</h1>
          <p className="text-gray-600 mt-2">Record payment details for this bill</p>
        </div>

        <MarkPaidForm payment={payment} />
      </main>
    </div>
  )
}
