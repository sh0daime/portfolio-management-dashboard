import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

/** Matches middleware: authenticated users go to the dashboard, others to login. */
export default async function Home() {
  const user = await getCurrentUser();
  redirect(user ? "/dashboard" : "/login");
}
