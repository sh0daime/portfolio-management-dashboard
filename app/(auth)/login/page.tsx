import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSafeUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getSafeUser();
  if (user) redirect("/dashboard");
  return <LoginForm />;
}
