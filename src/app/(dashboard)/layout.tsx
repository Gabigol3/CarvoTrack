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
  const { isCollapsed } = useSidebar();

  return (
    <div className="flex min-h-screen bg-carvao-profundo">
      <Sidebar />
      
      <div 
        className={cn(
          "flex flex-1 flex-col transition-[padding] duration-300 ease-in-out",
          isCollapsed ? "lg:pl-[80px]" : "lg:pl-[260px]"
        )}
      >
        <Header />
        
        <main className="flex-1 pb-16 lg:pb-0">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
        
        <MobileNav />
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
