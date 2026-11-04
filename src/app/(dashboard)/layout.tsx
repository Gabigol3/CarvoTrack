"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SidebarProvider, useSidebar } from "@/contexts/sidebar-context";
import { cn } from "@/lib/utils";

function DashboardInnerLayout({ children }: { children: React.ReactNode }) {
  const { isKioskMode } = useSidebar();

  return (
    <div className="flex min-h-screen bg-carvao-profundo">
      {!isKioskMode && <Sidebar />}
      
      <div className={cn("flex flex-1 flex-col", !isKioskMode && "lg:pl-[80px]")}>
        {!isKioskMode && <Header />}
        
        <main className={cn("flex-1", !isKioskMode && "pb-24 lg:pb-8")}>
          <div
            className={cn(
              "mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8",
              isKioskMode ? "max-w-[1920px]" : "max-w-7xl"
            )}
          >
            {children}
          </div>
        </main>
        
        {!isKioskMode && <MobileNav />}
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Show loading spinner while checking auth
  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-carvao-profundo">
        <div className="h-8 w-8 rounded-full border-2 border-madeira border-t-brasa animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <DashboardInnerLayout>{children}</DashboardInnerLayout>
    </SidebarProvider>
  );
}
