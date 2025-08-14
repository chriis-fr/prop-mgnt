import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Building2, Home, Users, MapPin } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"

export default async function PropertiesPage() {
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

  // Get properties with unit counts
  const { data: properties } = await supabase
    .from("properties")
    .select(`
      *,
      units (
        id,
        status,
        monthly_rent
      )
    `)
    .order("created_at", { ascending: false })

  // Calculate statistics
  const totalProperties = properties?.length || 0
  const totalUnits = properties?.reduce((sum, property) => sum + (property.units?.length || 0), 0) || 0
  const occupiedUnits =
    properties?.reduce(
      (sum, property) => sum + (property.units?.filter((unit) => unit.status === "occupied").length || 0),
      0,
    ) || 0
  const vacantUnits = totalUnits - occupiedUnits

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Property Management</h1>
            <p className="text-gray-600 mt-2">Manage properties and units</p>
          </div>
          <Button asChild>
            <Link href="/admin/properties/add">
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </Link>
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProperties}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Units</CardTitle>
              <Home className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUnits}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Occupied Units</CardTitle>
              <Users className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{occupiedUnits}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacant Units</CardTitle>
              <Home className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{vacantUnits}</div>
            </CardContent>
          </Card>
        </div>

        {/* Properties List */}
        <Card>
          <CardHeader>
            <CardTitle>All Properties</CardTitle>
            <CardDescription>{totalProperties} properties found</CardDescription>
          </CardHeader>
          <CardContent>
            {!properties || properties.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-600 mb-4">Get started by adding your first property.</p>
                <Button asChild>
                  <Link href="/admin/properties/add">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Property
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => {
                  const units = property.units || []
                  const occupiedCount = units.filter((unit) => unit.status === "occupied").length
                  const vacantCount = units.filter((unit) => unit.status === "vacant").length
                  const maintenanceCount = units.filter((unit) => unit.status === "maintenance").length
                  const totalRevenue = units.reduce((sum, unit) => sum + (unit.monthly_rent || 0), 0)

                  return (
                    <Card key={property.id} className="hover:shadow-lg transition-shadow">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">{property.name}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {property.address}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Unit Statistics */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 bg-green-50 rounded">
                            <div className="text-lg font-bold text-green-600">{occupiedCount}</div>
                            <div className="text-xs text-green-600">Occupied</div>
                          </div>
                          <div className="p-2 bg-yellow-50 rounded">
                            <div className="text-lg font-bold text-yellow-600">{vacantCount}</div>
                            <div className="text-xs text-yellow-600">Vacant</div>
                          </div>
                          <div className="p-2 bg-red-50 rounded">
                            <div className="text-lg font-bold text-red-600">{maintenanceCount}</div>
                            <div className="text-xs text-red-600">Maintenance</div>
                          </div>
                        </div>

                        {/* Property Info */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Total Units:</span>
                            <span className="font-medium">{units.length}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Monthly Revenue:</span>
                            <span className="font-medium text-green-600">Ksh {totalRevenue.toLocaleString()}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent">
                            <Link href={`/admin/properties/${property.id}`}>View</Link>
                          </Button>
                          <Button asChild size="sm" className="flex-1">
                            <Link href={`/admin/properties/${property.id}/units/add`}>Add Unit</Link>
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
