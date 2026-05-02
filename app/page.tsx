import { redirect } from "next/navigation";

/** Middleware handles `/`; this is a fallback if the request reaches the RSC. */
export default function Home() {
  redirect("/login");
}
