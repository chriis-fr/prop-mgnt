import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Phone, Mail, Home, Calendar, DollarSign, User } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"

export default async function TenantDetailsPage({ params }: { params: { id: string } }) {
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

  // Get tenant details
  const { data: tenant } = await supabase
    .from("tenants")
    .select(`
      *,
      units (
        *,
        properties (
          name,
          address
        )
      )
    `)
    .eq("id", params.id)
    .single()

  if (!tenant) {
    notFound()
  }

  // Get tenant payments
  const { data: payments } = await supabase
    .from("payments")
    .select("*")
    .eq("tenant_id", tenant.id)
    .order("due_date", { ascending: false })
    .limit(10)

  const totalPaid = payments?.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0) || 0
  const totalPending = payments?.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0) || 0

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/tenants">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tenants
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{tenant.full_name}</h1>
              <p className="text-gray-600 mt-1">Tenant Details</p>
            </div>
          </div>
          <Button asChild>
            <Link href={`/admin/tenants/${tenant.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Edit Tenant
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tenant Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Full Name</p>
                  <p className="font-medium">{tenant.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">ID Number</p>
                  <p className="font-medium">{tenant.id_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone Number</p>
                  <p className="font-medium flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {tenant.phone}
                  </p>
                </div>
                {tenant.email && (
                  <div>
                    <p className="text-sm text-gray-600">Email Address</p>
                    <p className="font-medium flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      {tenant.email}
                    </p>
                  </div>
                )}
                {tenant.emergency_contact && (
                  <div>
                    <p className="text-sm text-gray-600">Emergency Contact</p>
                    <p className="font-medium">{tenant.emergency_contact}</p>
                  </div>
                )}
                {tenant.emergency_phone && (
                  <div>
                    <p className="text-sm text-gray-600">Emergency Phone</p>
                    <p className="font-medium">{tenant.emergency_phone}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Unit Information */}
            {tenant.units && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Home className="h-5 w-5" />
                    Unit Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Property</p>
                    <p className="font-medium">{tenant.units.properties?.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Unit Number</p>
                    <p className="font-medium">{tenant.units.unit_number}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Unit Type</p>
                    <p className="font-medium">{tenant.units.unit_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Monthly Rent</p>
                    <p className="font-medium text-green-600">Ksh {tenant.units.monthly_rent.toLocaleString()}</p>
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-sm text-gray-600">Property Address</p>
                    <p className="font-medium">{tenant.units.properties?.address}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Lease Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Lease Information
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Status</p>
                  <Badge
                    variant={
                      tenant.status === "active" ? "default" : tenant.status === "pending" ? "secondary" : "outline"
                    }
                  >
                    {tenant.status}
                  </Badge>
                </div>
                {tenant.deposit_amount && (
                  <div>
                    <p className="text-sm text-gray-600">Deposit Amount</p>
                    <p className="font-medium">Ksh {tenant.deposit_amount.toLocaleString()}</p>
                  </div>
                )}
                {tenant.lease_start_date && (
                  <div>
                    <p className="text-sm text-gray-600">Lease Start Date</p>
                    <p className="font-medium">{new Date(tenant.lease_start_date).toLocaleDateString()}</p>
                  </div>
                )}
                {tenant.lease_end_date && (
                  <div>
                    <p className="text-sm text-gray-600">Lease End Date</p>
                    <p className="font-medium">{new Date(tenant.lease_end_date).toLocaleDateString()}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Payment Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payment Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-green-700">Total Paid</span>
                  <span className="font-medium text-green-700">Ksh {totalPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                  <span className="text-sm text-yellow-700">Total Pending</span>
                  <span className="font-medium text-yellow-700">Ksh {totalPending.toLocaleString()}</span>
                </div>
                <Button asChild className="w-full">
                  <Link href={`/admin/payments?tenant=${tenant.id}`}>View All Payments</Link>
                </Button>
              </CardContent>
            </Card>

            {/* Recent Payments */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Payments</CardTitle>
                <CardDescription>Last 10 payment records</CardDescription>
              </CardHeader>
              <CardContent>
                {!payments || payments.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No payment records found</p>
                ) : (
                  <div className="space-y-3">
                    {payments.slice(0, 5).map((payment) => (
                      <div key={payment.id} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div>
                          <p className="text-sm font-medium">{payment.payment_type}</p>
                          <p className="text-xs text-gray-500">
                            Due: {new Date(payment.due_date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">Ksh {payment.amount.toLocaleString()}</p>
                          <Badge
                            variant={
                              payment.status === "paid"
                                ? "default"
                                : payment.status === "pending"
                                  ? "secondary"
                                  : "destructive"
                            }
                            className="text-xs"
                          >
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
