"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CreditCard, LayoutDashboard, LineChart, LogOut, UserCircle } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

export function AppSidebar() {
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  const dashActive = pathname === "/dashboard";
  const invActive = pathname.startsWith("/investments");
  const txnActive = pathname.startsWith("/transactions");
  const analyticsActive = pathname === "/analytics" || pathname.startsWith("/analytics/");
  const profileActive = pathname === "/profile" || pathname.startsWith("/profile/");

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3 group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-2">
        <div className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center">
          <Link
            href="/dashboard"
            className="relative block size-9 shrink-0 group-data-[collapsible=icon]:size-10"
            aria-label="Portfolio OS — Dashboard"
          >
            <Image
              src="/logo_new.png"
              alt=""
              fill
              className="object-contain dark:invert"
              sizes="40px"
              priority
            />
          </Link>
          <div className="flex min-w-0 flex-col gap-0.5 group-data-[collapsible=icon]:hidden">
            <span className="font-heading truncate text-base font-semibold tracking-tight">Portfolio OS</span>
            <span className="truncate text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
              Management
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-3 text-xs font-semibold tracking-wide text-sidebar-foreground/80">
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1 px-1 group-data-[collapsible=icon]:px-0">
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href="/dashboard" />}
                  isActive={dashActive}
                  tooltip="Dashboard"
                >
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href="/investments" />}
                  isActive={invActive}
                  tooltip="Investments"
                >
                  <BarChart3 />
                  <span>Investments</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href="/transactions" />}
                  isActive={txnActive}
                  tooltip="Transactions"
                >
                  <CreditCard />
                  <span>Transactions</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href="/analytics" />}
                  isActive={analyticsActive}
                  tooltip="Analytics"
                >
                  <LineChart />
                  <span>Analytics</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href="/profile" />}
                  isActive={profileActive}
                  tooltip="Profile"
                >
                  <UserCircle />
                  <span>Profile</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-2 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:py-2">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" onClick={logout} tooltip="Log out">
              <LogOut />
              <span>Log out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
