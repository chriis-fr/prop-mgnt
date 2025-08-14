import { createClient } from "@/lib/supabase/server"
import { redirect, notFound } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Edit, Home, MapPin, User, DollarSign } from "lucide-react"
import Link from "next/link"
import AdminHeader from "@/components/admin-header"

export default async function PropertyDetailsPage({ params }: { params: { id: string } }) {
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

  // Get property details with units and caretaker
  const { data: property } = await supabase
    .from("properties")
    .select(`
      *,
      units (
        *,
        tenants (
          full_name,
          phone,
          email
        )
      ),
      users!properties_caretaker_id_fkey (
        full_name,
        email,
        phone
      )
    `)
    .eq("id", params.id)
    .single()

  if (!property) {
    notFound()
  }

  const units = property.units || []
  const occupiedUnits = units.filter((unit) => unit.status === "occupied")
  const vacantUnits = units.filter((unit) => unit.status === "vacant")
  const maintenanceUnits = units.filter((unit) => unit.status === "maintenance")
  const totalRevenue = units.reduce((sum, unit) => sum + (unit.monthly_rent || 0), 0)
  const occupancyRate = units.length > 0 ? (occupiedUnits.length / units.length) * 100 : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminHeader user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/properties">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Properties
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{property.name}</h1>
              <p className="text-gray-600 mt-1 flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {property.address}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href={`/admin/properties/${property.id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Edit Property
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/admin/properties/${property.id}/units/add`}>
                <Plus className="h-4 w-4 mr-2" />
                Add Unit
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Property Information */}
          <div className="lg:col-span-3 space-y-6">
            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Units</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{units.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Occupied</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{occupiedUnits.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Vacant</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">{vacantUnits.length}</div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{occupancyRate.toFixed(1)}%</div>
                </CardContent>
              </Card>
            </div>

            {/* Units List */}
            <Card>
              <CardHeader>
                <CardTitle>Units</CardTitle>
                <CardDescription>{units.length} units in this property</CardDescription>
              </CardHeader>
              <CardContent>
                {units.length === 0 ? (
                  <div className="text-center py-8">
                    <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No units found</h3>
                    <p className="text-gray-600 mb-4">Add units to this property to get started.</p>
                    <Button asChild>
                      <Link href={`/admin/properties/${property.id}/units/add`}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Unit
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {units.map((unit) => (
                      <Card key={unit.id} className="hover:shadow-md transition-shadow">
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <CardTitle className="text-lg">Unit {unit.unit_number}</CardTitle>
                            <Badge
                              variant={
                                unit.status === "occupied"
                                  ? "default"
                                  : unit.status === "vacant"
                                    ? "secondary"
                                    : "destructive"
                              }
                            >
                              {unit.status}
                            </Badge>
                          </div>
                          <CardDescription>{unit.unit_type}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="text-lg font-semibold text-green-600">
                            Ksh {unit.monthly_rent.toLocaleString()}/month
                          </div>

                          {unit.tenants && unit.tenants.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-sm font-medium">{unit.tenants[0].full_name}</p>
                              <p className="text-xs text-gray-500">{unit.tenants[0].phone}</p>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button asChild size="sm" variant="outline" className="flex-1 bg-transparent">
                              <Link href={`/admin/properties/${property.id}/units/${unit.id}`}>View</Link>
                            </Button>
                            <Button asChild size="sm" className="flex-1">
                              <Link href={`/admin/properties/${property.id}/units/${unit.id}/edit`}>Edit</Link>
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Property Details Sidebar */}
          <div className="space-y-6">
            {/* Property Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Home className="h-5 w-5" />
                  Property Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {property.description && (
                  <div>
                    <p className="text-sm text-gray-600">Description</p>
                    <p className="text-sm">{property.description}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-600">Total Units</p>
                  <p className="font-medium">{property.total_units || units.length}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Created</p>
                  <p className="font-medium">{new Date(property.created_at).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>

            {/* Caretaker Info */}
            {property.users && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Caretaker
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="font-medium">{property.users.full_name}</p>
                  <p className="text-sm text-gray-600">{property.users.email}</p>
                  {property.users.phone && <p className="text-sm text-gray-600">{property.users.phone}</p>}
                </CardContent>
              </Card>
            )}

            {/* Revenue Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Revenue Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="text-sm text-green-700">Monthly Potential</span>
                  <span className="font-medium text-green-700">Ksh {totalRevenue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-blue-700">Current Revenue</span>
                  <span className="font-medium text-blue-700">
                    Ksh {occupiedUnits.reduce((sum, unit) => sum + unit.monthly_rent, 0).toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
