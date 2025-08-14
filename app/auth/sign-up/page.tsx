import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import SignUpForm from "@/components/sign-up-form"

export default async function SignUpPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // If user is already logged in, redirect based on role
  if (user) {
    const { data: userData } = await supabase.from("users").select("role").eq("email", user.email).single()

    if (userData?.role === "admin" || userData?.role === "caretaker") {
      redirect("/admin")
    } else {
      redirect("/tenant")
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <SignUpForm />
    </div>
  )
}
