import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, DollarSign, AlertTriangle } from "lucide-react"
import Link from "next/link"
import TenantHeader from "@/components/tenant-header"

export default async function TenantDashboard() {
  const supabase = await createClient()

  // Check authentication and role
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: userData } = await supabase.from("users").select("role").eq("email", user.email).single()

  if (userData?.role !== "tenant") {
    redirect("/admin")
  }

  // Get tenant information
  const { data: tenant } = await supabase
    .from("tenants")
    .select("*, units(*, properties(name))")
    .eq("email", user.email)
    .single()

  // Get tenant payments
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("tenant_id", tenant?.id)
    .order("due_date", { ascending: false })
    .limit(5)

  const pendingPayments = payments?.filter((p) => p.status === "pending") || []
  const overduePayments = payments?.filter((p) => p.status === "pending" && new Date(p.due_date) < new Date()) || []

  return (
    <div className="min-h-screen bg-gray-50">
      <TenantHeader user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {tenant?.full_name}</h1>
          <p className="text-gray-600 mt-2">Here's your rental information and payment status.</p>
        </div>

        {/* Tenant Info Card */}
        {tenant && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Your Rental Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Property</p>
                <p className="font-medium">{tenant.units?.properties?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Unit Number</p>
                <p className="font-medium">{tenant.units?.unit_number}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Monthly Rent</p>
                <p className="font-medium">Ksh {tenant.units?.monthly_rent?.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Lease Status</p>
                <Badge variant={tenant.status === "active" ? "default" : "secondary"}>{tenant.status}</Badge>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Payment Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Pending Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingPayments.length === 0 ? (
                <p className="text-green-600">All payments up to date!</p>
              ) : (
                <div className="space-y-2">
                  {pendingPayments.map((payment) => (
                    <div key={payment.id} className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                      <span className="text-sm">{payment.payment_type}</span>
                      <span className="font-medium">Ksh {payment.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                Overdue Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {overduePayments.length === 0 ? (
                <p className="text-green-600">No overdue payments!</p>
              ) : (
                <div className="space-y-2">
                  {overduePayments.map((payment) => (
                    <div key={payment.id} className="flex justify-between items-center p-2 bg-red-50 rounded">
                      <span className="text-sm">{payment.payment_type}</span>
                      <span className="font-medium text-red-600">Ksh {payment.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tenant actions</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button asChild>
              <Link href="/tenant/payments">View Payment History</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/tenant/maintenance">Request Maintenance</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/tenant/profile">Update Profile</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
