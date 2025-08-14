import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Users, Phone, Mail, Home } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"
import TenantSearch from "@/components/tenant-search"

export default async function TenantsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string }>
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

  // Build query for tenants
  let query = supabase
    .from("tenants")
    .select(`
      *,
      units (
        unit_number,
        monthly_rent,
        properties (
          name
        )
      )
    `)
    .order("created_at", { ascending: false })

  // Apply search filter
  if (params.search) {
    query = query.or(
      `full_name.ilike.%${params.search}%,email.ilike.%${params.search}%,phone.ilike.%${params.search}%,id_number.ilike.%${params.search}%`,
    )
  }

  // Apply status filter
  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status)
  }

  const { data: tenants } = await query

  // Get summary statistics
  const { data: allTenants } = await supabase.from("tenants").select("status")
  const totalTenants = allTenants?.length || 0
  const activeTenants = allTenants?.filter((t) => t.status === "active").length || 0
  const pendingTenants = allTenants?.filter((t) => t.status === "pending").length || 0
  const inactiveTenants = allTenants?.filter((t) => t.status === "inactive").length || 0

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tenant Management</h1>
            <p className="text-gray-600 mt-2">Manage tenant information and leases</p>
          </div>
          <Button asChild>
            <Link href="/admin/tenants/add">
              <Plus className="h-4 w-4 mr-2" />
              Add Tenant
            </Link>
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tenants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalTenants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeTenants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Users className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{pendingTenants}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inactive</CardTitle>
              <Users className="h-4 w-4 text-gray-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">{inactiveTenants}</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <TenantSearch />

        {/* Tenants List */}
        <Card>
          <CardHeader>
            <CardTitle>All Tenants</CardTitle>
            <CardDescription>
              {tenants?.length || 0} tenant{(tenants?.length || 0) !== 1 ? "s" : ""} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!tenants || tenants.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tenants found</h3>
                <p className="text-gray-600 mb-4">Get started by adding your first tenant.</p>
                <Button asChild>
                  <Link href="/admin/tenants/add">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Tenant
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tenants.map((tenant) => (
                  <Card key={tenant.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{tenant.full_name}</CardTitle>
                        <Badge
                          variant={
                            tenant.status === "active"
                              ? "default"
                              : tenant.status === "pending"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {tenant.status}
                        </Badge>
                      </div>
                      <CardDescription>ID: {tenant.id_number}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-4 w-4 mr-2" />
                        {tenant.phone}
                      </div>
                      {tenant.email && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Mail className="h-4 w-4 mr-2" />
                          {tenant.email}
                        </div>
                      )}
                      {tenant.units && (
                        <div className="flex items-center text-sm text-gray-600">
                          <Home className="h-4 w-4 mr-2" />
                          Unit {tenant.units.unit_number} - {tenant.units.properties?.name}
                        </div>
                      )}
                      {tenant.units?.monthly_rent && (
                        <div className="text-sm font-medium text-green-600">
                          Ksh {tenant.units.monthly_rent.toLocaleString()}/month
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent">
                          <Link href={`/admin/tenants/${tenant.id}`}>View</Link>
                        </Button>
                        <Button asChild size="sm" className="flex-1">
                          <Link href={`/admin/tenants/${tenant.id}/edit`}>Edit</Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
