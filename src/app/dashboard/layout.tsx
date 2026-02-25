
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <DashboardSidebar />
        <SidebarInset className="flex flex-col">
          <header className="flex h-16 items-center border-b px-6 bg-card/50 backdrop-blur sticky top-0 z-40">
            <SidebarTrigger className="md:hidden mr-4" />
            <div className="flex-1">
              <h1 className="text-xl font-bold font-headline text-primary">Kingdom Family Hub</h1>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
