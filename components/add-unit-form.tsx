"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { addUnit } from "@/lib/property-actions"

interface AddUnitFormProps {
  propertyId: string
  propertyName: string
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Adding Unit...
        </>
      ) : (
        "Add Unit"
      )}
    </Button>
  )
}

export default function AddUnitForm({ propertyId, propertyName }: AddUnitFormProps) {
  const [state, formAction] = useActionState(addUnit.bind(null, propertyId), null)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/properties/${propertyId}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to {propertyName}
            </Link>
          </Button>
          <CardTitle>Unit Information</CardTitle>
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
            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="unitNumber" className="block text-sm font-medium text-gray-700">
                  Unit Number *
                </label>
                <Input id="unitNumber" name="unitNumber" type="text" required placeholder="e.g., A001, B12" />
              </div>

              <div className="space-y-2">
                <label htmlFor="unitType" className="block text-sm font-medium text-gray-700">
                  Unit Type *
                </label>
                <Select name="unitType" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select unit type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="studio">Studio</SelectItem>
                    <SelectItem value="1 bedroom">1 Bedroom</SelectItem>
                    <SelectItem value="2 bedroom">2 Bedroom</SelectItem>
                    <SelectItem value="3 bedroom">3 Bedroom</SelectItem>
                    <SelectItem value="4 bedroom">4 Bedroom</SelectItem>
                    <SelectItem value="penthouse">Penthouse</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700">
                  Monthly Rent (Ksh) *
                </label>
                <Input id="monthlyRent" name="monthlyRent" type="number" step="0.01" required placeholder="25000" />
              </div>

              <div className="space-y-2">
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <Select name="status" defaultValue="vacant">
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vacant">Vacant</SelectItem>
                    <SelectItem value="occupied">Occupied</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  )
}
