import { formatDistanceToNow } from "date-fns"

interface Payment {
  id: string
  amount: number
  due_date: string
  payment_type: string
  tenants: {
    full_name: string
  }
  units: {
    unit_number: string
  }
}

interface OverduePaymentsProps {
  payments: Payment[]
}

export default function OverduePayments({ payments }: OverduePaymentsProps) {
  if (payments.length === 0) {
    return (
      <div className="text-center text-green-600 py-4">
        <p className="text-sm">No overdue payments!</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {payments.map((payment) => (
        <div
          key={payment.id}
          className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
        >
          <div className="flex-1">
            <p className="text-sm font-medium">{payment.tenants.full_name}</p>
            <p className="text-xs text-gray-500">Unit {payment.units.unit_number}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-red-600">Ksh {payment.amount.toLocaleString()}</p>
            <p className="text-xs text-red-500">
              {formatDistanceToNow(new Date(payment.due_date), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
