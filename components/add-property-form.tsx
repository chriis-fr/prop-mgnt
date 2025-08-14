"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { addProperty } from "@/lib/property-actions"

interface Caretaker {
  id: string
  full_name: string
  email: string
}

interface AddPropertyFormProps {
  caretakers: Caretaker[]
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Adding Property...
        </>
      ) : (
        "Add Property"
      )}
    </Button>
  )
}

export default function AddPropertyForm({ caretakers }: AddPropertyFormProps) {
  const [state, formAction] = useActionState(addProperty, null)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/properties">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Properties
            </Link>
          </Button>
          <CardTitle>Property Information</CardTitle>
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
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Property Name *
                </label>
                <Input id="name" name="name" type="text" required placeholder="e.g., Sunrise Apartments" />
              </div>

              <div className="space-y-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                  Address *
                </label>
                <Textarea
                  id="address"
                  name="address"
                  required
                  placeholder="Full property address"
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="totalUnits" className="block text-sm font-medium text-gray-700">
                  Total Units
                </label>
                <Input id="totalUnits" name="totalUnits" type="number" min="0" placeholder="0" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Property description and amenities"
                  className="min-h-[120px]"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="caretakerId" className="block text-sm font-medium text-gray-700">
                  Assign Caretaker
                </label>
                <Select name="caretakerId">
                  <SelectTrigger>
                    <SelectValue placeholder="Select a caretaker" />
                  </SelectTrigger>
                  <SelectContent>
                    {caretakers.map((caretaker) => (
                      <SelectItem key={caretaker.id} value={caretaker.id}>
                        {caretaker.full_name} ({caretaker.email})
                      </SelectItem>
                    ))}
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
