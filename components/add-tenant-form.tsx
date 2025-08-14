"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { addTenant } from "@/lib/tenant-actions"

interface Unit {
  id: string
  unit_number: string
  monthly_rent: number
  properties: {
    name: string
  }
}

interface AddTenantFormProps {
  availableUnits: Unit[]
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Adding Tenant...
        </>
      ) : (
        "Add Tenant"
      )}
    </Button>
  )
}

export default function AddTenantForm({ availableUnits }: AddTenantFormProps) {
  const [state, formAction] = useActionState(addTenant, null)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/tenants">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Tenants
            </Link>
          </Button>
          <CardTitle>Tenant Information</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          {state?.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{state.error}</div>
          )}

          {state?.success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {state.success}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Personal Information</h3>

              <div className="space-y-2">
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <Input id="fullName" name="fullName" type="text" required />
              </div>

              <div className="space-y-2">
                <label htmlFor="idNumber" className="block text-sm font-medium text-gray-700">
                  ID Number *
                </label>
                <Input id="idNumber" name="idNumber" type="text" required />
              </div>

              <div className="space-y-2">
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number *
                </label>
                <Input id="phone" name="phone" type="tel" required />
              </div>

              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address
                </label>
                <Input id="email" name="email" type="email" />
              </div>
            </div>

            {/* Emergency Contact & Lease Info */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Emergency Contact & Lease</h3>

              <div className="space-y-2">
                <label htmlFor="emergencyContact" className="block text-sm font-medium text-gray-700">
                  Emergency Contact Name
                </label>
                <Input id="emergencyContact" name="emergencyContact" type="text" />
              </div>

              <div className="space-y-2">
                <label htmlFor="emergencyPhone" className="block text-sm font-medium text-gray-700">
                  Emergency Contact Phone
                </label>
                <Input id="emergencyPhone" name="emergencyPhone" type="tel" />
              </div>

              <div className="space-y-2">
                <label htmlFor="unitId" className="block text-sm font-medium text-gray-700">
                  Assign Unit
                </label>
                <Select name="unitId">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableUnits.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>
                        Unit {unit.unit_number} - {unit.properties.name} (Ksh {unit.monthly_rent.toLocaleString()})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="depositAmount" className="block text-sm font-medium text-gray-700">
                  Deposit Amount (Ksh)
                </label>
                <Input id="depositAmount" name="depositAmount" type="number" step="0.01" />
              </div>
            </div>
          </div>

          {/* Lease Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="leaseStartDate" className="block text-sm font-medium text-gray-700">
                Lease Start Date
              </label>
              <Input id="leaseStartDate" name="leaseStartDate" type="date" />
            </div>

            <div className="space-y-2">
              <label htmlFor="leaseEndDate" className="block text-sm font-medium text-gray-700">
                Lease End Date
              </label>
              <Input id="leaseEndDate" name="leaseEndDate" type="date" />
            </div>
          </div>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  )
}
