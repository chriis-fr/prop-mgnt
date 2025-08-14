"use client"

import { useActionState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, ArrowLeft, DollarSign } from "lucide-react"
import Link from "next/link"
import { markPaymentPaid } from "@/lib/payment-actions"

interface Payment {
  id: string
  amount: number
  payment_type: string
  due_date: string
  tenants: {
    full_name: string
    phone: string
  }
  units: {
    unit_number: string
    properties: {
      name: string
    }
  }
}

interface MarkPaidFormProps {
  payment: Payment
}

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Marking as Paid...
        </>
      ) : (
        "Mark as Paid"
      )}
    </Button>
  )
}

export default function MarkPaidForm({ payment }: MarkPaidFormProps) {
  const [state, formAction] = useActionState(markPaymentPaid.bind(null, payment.id), null)

  return (
    <div className="space-y-6">
      {/* Payment Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Payment Details
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Tenant</p>
            <p className="font-medium">{payment.tenants.full_name}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Unit</p>
            <p className="font-medium">
              Unit {payment.units.unit_number} - {payment.units.properties.name}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Payment Type</p>
            <p className="font-medium capitalize">{payment.payment_type}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Amount</p>
            <p className="font-medium text-green-600">Ksh {payment.amount.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Due Date</p>
            <p className="font-medium">{new Date(payment.due_date).toLocaleDateString()}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Phone</p>
            <p className="font-medium">{payment.tenants.phone}</p>
          </div>
        </CardContent>
      </Card>

      {/* Mark as Paid Form */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/payments">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Payments
              </Link>
            </Button>
            <CardTitle>Record Payment Information</CardTitle>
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
              </div>

              <div className="space-y-4">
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
    </div>
  )
}
