import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Building2, Users, DollarSign, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"
import RecentPayments from "@/components/recent-payments"
import OverduePayments from "@/components/overdue-payments"

export default async function AdminDashboard() {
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

  // Fetch dashboard statistics
  const [
    { data: properties },
    { data: units },
    { data: tenants },
    { data: payments },
    { data: overduePayments },
    { data: recentPayments },
  ] = await Promise.all([
    supabase.from("properties").select("*"),
    supabase.from("units").select("*"),
    supabase.from("tenants").select("*").eq("status", "active"),
    supabase.from("payments").select("*"),
    supabase
      .from("payments")
      .select("*, tenants(full_name), units(unit_number)")
      .eq("status", "pending")
      .lt("due_date", new Date().toISOString())
      .order("due_date", { ascending: true })
      .limit(5),
    supabase
      .from("payments")
      .select("*, tenants(full_name), units(unit_number)")
      .eq("status", "paid")
      .order("payment_date", { ascending: false })
      .limit(5),
  ])

  // Calculate statistics
  const totalProperties = properties?.length || 0
  const totalUnits = units?.length || 0
  const occupiedUnits = units?.filter((unit) => unit.status === "occupied").length || 0
  const vacantUnits = totalUnits - occupiedUnits
  const totalTenants = tenants?.length || 0
  const pendingPayments = payments?.filter((p) => p.status === "pending").length || 0
  const paidPayments = payments?.filter((p) => p.status === "paid").length || 0

  // Calculate pending balance
  const pendingBalance = payments?.filter((p) => p.status === "pending").reduce((sum, p) => sum + p.amount, 0) || 0

  // Calculate occupancy rate
  const occupancyRate = totalUnits > 0 ? (occupiedUnits / totalUnits) * 100 : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your properties.</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Balance</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Ksh {pendingBalance.toLocaleString()}</div>
              <div className="flex items-center text-xs text-red-600">
                <TrendingDown className="h-3 w-3 mr-1" />
                {pendingPayments} pending payments
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Tenants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTenants}</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                {paidPayments} paid up
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Properties</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProperties}</div>
              <div className="text-xs text-muted-foreground">{totalUnits} total units</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{occupancyRate.toFixed(1)}%</div>
              <div className="text-xs text-muted-foreground">{vacantUnits} vacant units</div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common management tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button asChild className="w-full">
                <Link href="/admin/tenants/add">Add New Tenant</Link>
              </Button>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/admin/properties/add">Add New Property</Link>
              </Button>
              <Button asChild variant="outline" className="w-full bg-transparent">
                <Link href="/admin/payments">Record Payment</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
              <CardDescription>Latest payment activities</CardDescription>
            </CardHeader>
            <CardContent>
              <RecentPayments payments={recentPayments || []} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Overdue Payments
              </CardTitle>
              <CardDescription>Payments past due date</CardDescription>
            </CardHeader>
            <CardContent>
              <OverduePayments payments={overduePayments || []} />
            </CardContent>
          </Card>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/admin/tenants">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Tenant Management
                </CardTitle>
                <CardDescription>Manage tenant information and leases</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">{totalTenants}</span>
                  <Badge variant="secondary">Active</Badge>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/admin/properties">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Property Management
                </CardTitle>
                <CardDescription>Manage properties and units</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">{totalUnits}</span>
                  <Badge variant="secondary">Units</Badge>
                </div>
              </CardContent>
            </Link>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <Link href="/admin/payments">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payment Management
                </CardTitle>
                <CardDescription>Track payments and generate bills</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="text-2xl font-bold">{pendingPayments}</span>
                  <Badge variant="destructive">Pending</Badge>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>
      </main>
    </div>
  )
}
