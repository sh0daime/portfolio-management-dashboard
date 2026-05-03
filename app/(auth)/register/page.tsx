import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getSafeUser } from "@/lib/auth";

export default async function RegisterPage() {
  const user = await getSafeUser();
  if (user) redirect("/dashboard");
  return <RegisterForm />;
}
