import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";

export function Topbar({ title }: { title: string }) {
  return (
    <header className="flex h-14 shrink-0 items-stretch gap-2 border-b bg-background px-4 md:px-6">
      <div className="flex items-center">
        <SidebarTrigger className="-ml-1" />
      </div>
      <Separator orientation="vertical" className="mr-2 shrink-0 self-stretch w-px bg-border" />
      <div className="flex min-w-0 flex-1 items-center">
        <h1 className="font-heading text-lg font-semibold tracking-tight">{title}</h1>
      </div>
      <div className="flex items-center border-l border-border pl-2">
        <ThemeToggle />
      </div>
    </header>
  );
}
