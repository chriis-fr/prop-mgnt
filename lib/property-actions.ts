"use server"

import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export async function addProperty(prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const name = formData.get("name")
  const address = formData.get("address")
  const description = formData.get("description")
  const totalUnits = formData.get("totalUnits")
  const caretakerId = formData.get("caretakerId")

  if (!name || !address) {
    return { error: "Property name and address are required" }
  }

  const supabase = await createClient()

  try {
    // Insert property
    const propertyData: any = {
      name: name.toString(),
      address: address.toString(),
    }

    if (description) propertyData.description = description.toString()
    if (totalUnits) propertyData.total_units = Number.parseInt(totalUnits.toString())
    if (caretakerId) propertyData.caretaker_id = caretakerId.toString()

    const { data: property, error: propertyError } = await supabase
      .from("properties")
      .insert(propertyData)
      .select()
      .single()

    if (propertyError) {
      return { error: propertyError.message }
    }

    redirect("/admin/properties")
  } catch (error) {
    console.error("Add property error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function addUnit(propertyId: string, prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const unitNumber = formData.get("unitNumber")
  const unitType = formData.get("unitType")
  const monthlyRent = formData.get("monthlyRent")
  const status = formData.get("status") || "vacant"

  if (!unitNumber || !unitType || !monthlyRent) {
    return { error: "Unit number, type, and monthly rent are required" }
  }

  const supabase = await createClient()

  try {
    // Check if unit number already exists for this property
    const { data: existingUnit } = await supabase
      .from("units")
      .select("id")
      .eq("property_id", propertyId)
      .eq("unit_number", unitNumber)
      .single()

    if (existingUnit) {
      return { error: "A unit with this number already exists in this property" }
    }

    // Insert unit
    const unitData = {
      property_id: propertyId,
      unit_number: unitNumber.toString(),
      unit_type: unitType.toString(),
      monthly_rent: Number.parseFloat(monthlyRent.toString()),
      status: status.toString(),
    }

    const { error: unitError } = await supabase.from("units").insert(unitData)

    if (unitError) {
      return { error: unitError.message }
    }

    // Update property total_units count
    const { data: units } = await supabase.from("units").select("id").eq("property_id", propertyId)
    const totalUnits = units?.length || 0

    await supabase.from("properties").update({ total_units: totalUnits }).eq("id", propertyId)

    return { success: "Unit added successfully" }
  } catch (error) {
    console.error("Add unit error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}

export async function updateUnit(unitId: string, prevState: any, formData: FormData) {
  if (!formData) {
    return { error: "Form data is missing" }
  }

  const unitNumber = formData.get("unitNumber")
  const unitType = formData.get("unitType")
  const monthlyRent = formData.get("monthlyRent")
  const status = formData.get("status")

  if (!unitNumber || !unitType || !monthlyRent || !status) {
    return { error: "All fields are required" }
  }

  const supabase = await createClient()

  try {
    // Get current unit to check property_id
    const { data: currentUnit } = await supabase.from("units").select("property_id").eq("id", unitId).single()

    if (!currentUnit) {
      return { error: "Unit not found" }
    }

    // Check if unit number already exists for other units in the same property
    const { data: existingUnit } = await supabase
      .from("units")
      .select("id")
      .eq("property_id", currentUnit.property_id)
      .eq("unit_number", unitNumber)
      .neq("id", unitId)
      .single()

    if (existingUnit) {
      return { error: "A unit with this number already exists in this property" }
    }

    // Update unit
    const unitData = {
      unit_number: unitNumber.toString(),
      unit_type: unitType.toString(),
      monthly_rent: Number.parseFloat(monthlyRent.toString()),
      status: status.toString(),
    }

    const { error: unitError } = await supabase.from("units").update(unitData).eq("id", unitId)

    if (unitError) {
      return { error: unitError.message }
    }

    return { success: "Unit updated successfully" }
  } catch (error) {
    console.error("Update unit error:", error)
    return { error: "An unexpected error occurred. Please try again." }
  }
}
