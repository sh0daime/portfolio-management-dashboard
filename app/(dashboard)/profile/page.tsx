import { redirect } from "next/navigation";
import { ProfilePageClient } from "@/components/profile/ProfilePageClient";
import { Topbar } from "@/components/layout/Topbar";
import { getCurrentUser } from "@/lib/auth";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <>
      <Topbar title="Profile" />
      <div className="border-b border-border px-4 py-2.5 md:px-6">
        <p className="text-sm text-muted-foreground">
          Manage your account details and security settings.
        </p>
      </div>
      <div className="flex flex-1 flex-col overflow-auto p-4 md:p-6">
        <ProfilePageClient />
      </div>
    </>
  );
}
