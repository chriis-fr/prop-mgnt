import { formatDistanceToNow } from "date-fns"

interface Payment {
  id: string
  amount: number
  payment_date: string
  payment_type: string
  tenants: {
    full_name: string
  }
  units: {
    unit_number: string
  }
}

interface RecentPaymentsProps {
  payments: Payment[]
}

export default function RecentPayments({ payments }: RecentPaymentsProps) {
  if (payments.length === 0) {
    return (
      <div className="text-center text-gray-500 py-4">
        <p className="text-sm">No recent payments</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {payments.map((payment) => (
        <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex-1">
            <p className="text-sm font-medium">{payment.tenants.full_name}</p>
            <p className="text-xs text-gray-500">Unit {payment.units.unit_number}</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">Ksh {payment.amount.toLocaleString()}</p>
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(payment.payment_date), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}
