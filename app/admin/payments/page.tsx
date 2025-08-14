import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, DollarSign, TrendingUp, TrendingDown, AlertTriangle } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"
import PaymentSearch from "@/components/payment-search"

export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; tenant?: string }>
}) {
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

  // Await searchParams
  const params = await searchParams

  // Build query for payments
  let query = supabase
    .from("payments")
    .select(`
      *,
      tenants (
        full_name,
        phone,
        email
      ),
      units (
        unit_number,
        properties (
          name
        )
      )
    `)
    .order("due_date", { ascending: false })

  // Apply filters
  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status)
  }

  if (params.tenant) {
    query = query.eq("tenant_id", params.tenant)
  }

  const { data: payments } = await query

  // Get summary statistics
  const { data: allPayments } = await supabase.from("payments").select("amount, status, due_date")
  const totalPayments = allPayments?.length || 0
  const paidPayments = allPayments?.filter((p) => p.status === "paid") || []
  const pendingPayments = allPayments?.filter((p) => p.status === "pending") || []
  const overduePayments = allPayments?.filter((p) => p.status === "pending" && new Date(p.due_date) < new Date()) || []

  const totalPaid = paidPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalOverdue = overduePayments.reduce((sum, p) => sum + p.amount, 0)

  // Get tenants for filter dropdown
  const { data: tenants } = await supabase.from("tenants").select("id, full_name").eq("status", "active")

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Payment Management</h1>
            <p className="text-gray-600 mt-2">Track payments and manage billing</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/payments/bills/generate">Generate Bills</Link>
            </Button>
            <Button asChild>
              <Link href="/admin/payments/record">
                <Plus className="h-4 w-4 mr-2" />
                Record Payment
              </Link>
            </Button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Payments</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalPayments}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">Ksh {totalPaid.toLocaleString()}</div>
              <div className="text-xs text-green-600">{paidPayments.length} payments</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
              <TrendingDown className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">Ksh {totalPending.toLocaleString()}</div>
              <div className="text-xs text-yellow-600">{pendingPayments.length} payments</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">Ksh {totalOverdue.toLocaleString()}</div>
              <div className="text-xs text-red-600">{overduePayments.length} payments</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <PaymentSearch tenants={tenants || []} />

        {/* Payments List */}
        <Card>
          <CardHeader>
            <CardTitle>All Payments</CardTitle>
            <CardDescription>
              {payments?.length || 0} payment{(payments?.length || 0) !== 1 ? "s" : ""} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!payments || payments.length === 0 ? (
              <div className="text-center py-12">
                <DollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No payments found</h3>
                <p className="text-gray-600 mb-4">Start by recording your first payment.</p>
                <Button asChild>
                  <Link href="/admin/payments/record">
                    <Plus className="h-4 w-4 mr-2" />
                    Record Payment
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium">Tenant</th>
                      <th className="text-left py-3 px-4 font-medium">Unit</th>
                      <th className="text-left py-3 px-4 font-medium">Type</th>
                      <th className="text-left py-3 px-4 font-medium">Amount</th>
                      <th className="text-left py-3 px-4 font-medium">Due Date</th>
                      <th className="text-left py-3 px-4 font-medium">Status</th>
                      <th className="text-left py-3 px-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => {
                      const isOverdue = payment.status === "pending" && new Date(payment.due_date) < new Date()

                      return (
                        <tr key={payment.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">{payment.tenants?.full_name}</p>
                              <p className="text-sm text-gray-500">{payment.tenants?.phone}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium">Unit {payment.units?.unit_number}</p>
                              <p className="text-sm text-gray-500">{payment.units?.properties?.name}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="capitalize">{payment.payment_type}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium">Ksh {payment.amount.toLocaleString()}</span>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <p className={isOverdue ? "text-red-600 font-medium" : ""}>
                                {new Date(payment.due_date).toLocaleDateString()}
                              </p>
                              {payment.payment_date && (
                                <p className="text-sm text-gray-500">
                                  Paid: {new Date(payment.payment_date).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <Badge
                              variant={payment.status === "paid" ? "default" : isOverdue ? "destructive" : "secondary"}
                            >
                              {isOverdue ? "overdue" : payment.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              {payment.status === "pending" && (
                                <Button asChild size="sm">
                                  <Link href={`/admin/payments/${payment.id}/mark-paid`}>Mark Paid</Link>
                                </Button>
                              )}
                              <Button asChild size="sm" variant="outline">
                                <Link href={`/admin/payments/${payment.id}`}>View</Link>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
