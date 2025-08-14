import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // If no user, redirect to login
  if (!user) {
    redirect("/auth/login")
  }

  // Get user role and redirect accordingly
  const { data: userData } = await supabase.from("users").select("role").eq("email", user.email).single()

  if (userData?.role === "admin" || userData?.role === "caretaker") {
    redirect("/admin")
  } else {
    redirect("/tenant")
  }
}
