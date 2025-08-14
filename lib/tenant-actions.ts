"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function addTenant(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const fullName = formData.get("fullName")
  const idNumber = formData.get("idNumber")
  const phone = formData.get("phone")
  const email = formData.get("email")
  const emergencyContact = formData.get("emergencyContact")
  const emergencyPhone = formData.get("emergencyPhone")
  const unitId = formData.get("unitId")
  const depositAmount = formData.get("depositAmount")
  const leaseStartDate = formData.get("leaseStartDate")
  const leaseEndDate = formData.get("leaseEndDate")

  if (!fullName || !idNumber || !phone) {
    return { error: "Full name, ID number, and phone are required" }
  }

  const supabase = await createClient()

  try {
    // Check if ID number already exists
    const { data: existingTenant } = await supabase.from("tenants").select("id").eq("id_number", idNumber).single()

    if (existingTenant) {
      return { error: "A tenant with this ID number already exists" }
    }

    // Insert tenant
    const tenantData: any = {
      full_name: fullName.toString(),
      id_number: idNumber.toString(),
      phone: phone.toString(),
      status: "active",
    }

    if (email) tenantData.email = email.toString()
    if (emergencyContact) tenantData.emergency_contact = emergencyContact.toString()
    if (emergencyPhone) tenantData.emergency_phone = emergencyPhone.toString()
    if (unitId) tenantData.unit_id = unitId.toString()
    if (depositAmount) tenantData.deposit_amount = Number.parseFloat(depositAmount.toString())
    if (leaseStartDate) tenantData.lease_start_date = leaseStartDate.toString()
    if (leaseEndDate) tenantData.lease_end_date = leaseEndDate.toString()

    const { data: tenant, error: tenantError } = await supabase.from("tenants").insert(tenantData).select().single()

    if (tenantError) {
      return { error: tenantError.message }
    }

    // If unit is assigned, update unit status to occupied
    if (unitId) {
      const { error: unitError } = await supabase.from("units").update({ status: "occupied" }).eq("id", unitId)

      if (unitError) {
        console.error("Error updating unit status:", unitError)
      }
    }

    redirect("/admin/tenants")
  } catch (error) {
    console.error("Add tenant error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function updateTenant(tenantId: string, prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const fullName = formData.get("fullName")
  const idNumber = formData.get("idNumber")
  const phone = formData.get("phone")
  const email = formData.get("email")
  const emergencyContact = formData.get("emergencyContact")
  const emergencyPhone = formData.get("emergencyPhone")
  const unitId = formData.get("unitId")
  const depositAmount = formData.get("depositAmount")
  const leaseStartDate = formData.get("leaseStartDate")
  const leaseEndDate = formData.get("leaseEndDate")
  const status = formData.get("status")

  if (!fullName || !idNumber || !phone) {
    return { error: "Full name, ID number, and phone are required" }
  }

  const supabase = await createClient()

  try {
    // Get current tenant data
    const { data: currentTenant } = await supabase.from("tenants").select("unit_id").eq("id", tenantId).single()

    if (!currentTenant) {
      return { error: "Tenant not found" }
    }

    // Check if ID number already exists for other tenants
    const { data: existingTenant } = await supabase
      .from("tenants")
      .select("id")
      .eq("id_number", idNumber)
      .neq("id", tenantId)
      .single()

    if (existingTenant) {
      return { error: "A tenant with this ID number already exists" }
    }

    // Update tenant
    const tenantData: any = {
      full_name: fullName.toString(),
      id_number: idNumber.toString(),
      phone: phone.toString(),
      status: status?.toString() || "active",
    }

    if (email) tenantData.email = email.toString()
    if (emergencyContact) tenantData.emergency_contact = emergencyContact.toString()
    if (emergencyPhone) tenantData.emergency_phone = emergencyPhone.toString()
    if (unitId) tenantData.unit_id = unitId.toString()
    if (depositAmount) tenantData.deposit_amount = Number.parseFloat(depositAmount.toString())
    if (leaseStartDate) tenantData.lease_start_date = leaseStartDate.toString()
    if (leaseEndDate) tenantData.lease_end_date = leaseEndDate.toString()

    const { error: tenantError } = await supabase.from("tenants").update(tenantData).eq("id", tenantId)

    if (tenantError) {
      return { error: tenantError.message }
    }

    // Handle unit changes
    const oldUnitId = currentTenant.unit_id
    const newUnitId = unitId?.toString()

    if (oldUnitId !== newUnitId) {
      // If old unit exists, set it to vacant
      if (oldUnitId) {
        await supabase.from("units").update({ status: "vacant" }).eq("id", oldUnitId)
      }

      // If new unit exists, set it to occupied
      if (newUnitId) {
        await supabase.from("units").update({ status: "occupied" }).eq("id", newUnitId)
      }
    }

    return { success: "Tenant updated successfully" }
  } catch (error) {
    console.error("Update tenant error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}
