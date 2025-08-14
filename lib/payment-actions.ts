"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function recordPayment(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const tenantId = formData.get("tenantId")
  const unitId = formData.get("unitId")
  const paymentType = formData.get("paymentType")
  const amount = formData.get("amount")
  const paymentMethod = formData.get("paymentMethod")
  const paymentDate = formData.get("paymentDate")
  const referenceNumber = formData.get("referenceNumber")
  const notes = formData.get("notes")

  if (!tenantId || !unitId || !paymentType || !amount || !paymentDate) {
    return { error: "Tenant, unit, payment type, amount, and payment date are required" }
  }

  const supabase = await createClient()

  try {
    // Insert payment record
    const paymentData: any = {
      tenant_id: tenantId.toString(),
      unit_id: unitId.toString(),
      payment_type: paymentType.toString(),
      amount: Number.parseFloat(amount.toString()),
      payment_date: paymentDate.toString(),
      due_date: paymentDate.toString(), // For recorded payments, due date is same as payment date
      status: "paid",
    }

    if (paymentMethod) paymentData.payment_method = paymentMethod.toString()
    if (referenceNumber) paymentData.reference_number = referenceNumber.toString()
    if (notes) paymentData.notes = notes.toString()

    const { error: paymentError } = await supabase.from("payments").insert(paymentData)

    if (paymentError) {
      return { error: paymentError.message }
    }

    redirect("/admin/payments")
  } catch (error) {
    console.error("Record payment error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function markPaymentPaid(paymentId: string, prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const paymentDate = formData.get("paymentDate")
  const paymentMethod = formData.get("paymentMethod")
  const referenceNumber = formData.get("referenceNumber")
  const notes = formData.get("notes")

  if (!paymentDate) {
    return { error: "Payment date is required" }
  }

  const supabase = await createClient()

  try {
    const updateData: any = {
      status: "paid",
      payment_date: paymentDate.toString(),
    }

    if (paymentMethod) updateData.payment_method = paymentMethod.toString()
    if (referenceNumber) updateData.reference_number = referenceNumber.toString()
    if (notes) updateData.notes = notes.toString()

    const { error } = await supabase.from("payments").update(updateData).eq("id", paymentId)

    if (error) {
      return { error: error.message }
    }

    return { success: "Payment marked as paid successfully" }
  } catch (error) {
    console.error("Mark payment paid error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function generateMonthlyBills(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const month = formData.get("month")
  const year = formData.get("year")

  if (!month || !year) {
    return { error: "Month and year are required" }
  }

  const supabase = await createClient()

  try {
    // Get all active tenants with their units
    const { data: tenants } = await supabase
      .from("tenants")
      .select(`
        id,
        full_name,
        units (
          id,
          monthly_rent
        )
      `)
      .eq("status", "active")
      .not("units", "is", null)

    if (!tenants || tenants.length === 0) {
      return { error: "No active tenants found" }
    }

    // Generate bills for each tenant
    const bills = []
    const dueDate = new Date(Number.parseInt(year.toString()), Number.parseInt(month.toString()), 1) // First day of next month

    for (const tenant of tenants) {
      if (tenant.units) {
        // Check if bill already exists for this month
        const { data: existingBill } = await supabase
          .from("payments")
          .select("id")
          .eq("tenant_id", tenant.id)
          .eq("payment_type", "rent")
          .gte("due_date", `${year}-${month.toString().padStart(2, "0")}-01`)
          .lt("due_date", `${year}-${(Number.parseInt(month.toString()) + 1).toString().padStart(2, "0")}-01`)
          .single()

        if (!existingBill) {
          bills.push({
            tenant_id: tenant.id,
            unit_id: tenant.units.id,
            amount: tenant.units.monthly_rent,
            payment_type: "rent",
            due_date: dueDate.toISOString().split("T")[0],
            status: "pending",
          })
        }
      }
    }

    if (bills.length === 0) {
      return { error: "Bills for this month have already been generated" }
    }

    // Insert all bills
    const { error: insertError } = await supabase.from("payments").insert(bills)

    if (insertError) {
      return { error: insertError.message }
    }

    return { success: `Successfully generated ${bills.length} bills for ${month}/${year}` }
  } catch (error) {
    console.error("Generate bills error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}
