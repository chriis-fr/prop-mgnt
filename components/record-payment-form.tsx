"use client"

import { useActionState, useState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { recordPayment } from "@/lib/payment-actions"

interface Tenant {
  id: string
  full_name: string
  phone: string
  units: {
    id: string
    unit_number: string
    monthly_rent: number
    properties: {
      name: string
    }
  }
}

interface RecordPaymentFormProps {
  tenants: Tenant[]
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Recording Payment...
        </>
      ) : (
        "Record Payment"
      )}
    </Button>
  )
}

export default function RecordPaymentForm({ tenants }: RecordPaymentFormProps) {
  const [state, formAction] = useActionState(recordPayment, null)
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null)

  const handleTenantChange = (tenantId: string) => {
    const tenant = tenants.find((t) => t.id === tenantId)
    setSelectedTenant(tenant || null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/payments">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Payments
            </Link>
          </Button>
          <CardTitle>Payment Information</CardTitle>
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
                <label htmlFor="tenantId" className="block text-sm font-medium text-gray-700">
                  Select Tenant *
                </label>
                <Select name="tenantId" onValueChange={handleTenantChange} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a tenant" />
                  </SelectTrigger>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.full_name} - Unit {tenant.units?.unit_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedTenant && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">Tenant Details</h4>
                  <p className="text-sm text-gray-600">
                    <strong>Unit:</strong> {selectedTenant.units?.unit_number} -{" "}
                    {selectedTenant.units?.properties?.name}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Monthly Rent:</strong> Ksh {selectedTenant.units?.monthly_rent?.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Phone:</strong> {selectedTenant.phone}
                  </p>
                  <input type="hidden" name="unitId" value={selectedTenant.units?.id || ""} />
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="paymentType" className="block text-sm font-medium text-gray-700">
                  Payment Type *
                </label>
                <Select name="paymentType" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rent">Rent</SelectItem>
                    <SelectItem value="water">Water Bill</SelectItem>
                    <SelectItem value="electricity">Electricity Bill</SelectItem>
                    <SelectItem value="maintenance">Maintenance Fee</SelectItem>
                    <SelectItem value="deposit">Security Deposit</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
                  Amount (Ksh) *
                </label>
                <Input id="amount" name="amount" type="number" step="0.01" required placeholder="25000" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700">
                  Payment Method
                </label>
                <Select name="paymentMethod">
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment method" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="mobile_money">Mobile Money</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                    <SelectItem value="card">Card Payment</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="paymentDate" className="block text-sm font-medium text-gray-700">
                  Payment Date *
                </label>
                <Input
                  id="paymentDate"
                  name="paymentDate"
                  type="date"
                  required
                  defaultValue={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="referenceNumber" className="block text-sm font-medium text-gray-700">
                  Reference Number
                </label>
                <Input id="referenceNumber" name="referenceNumber" type="text" placeholder="Transaction reference" />
              </div>

              <div className="space-y-2">
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                  Notes
                </label>
                <Textarea id="notes" name="notes" placeholder="Additional notes about this payment" />
              </div>
            </div>
          </div>

          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  )
}
