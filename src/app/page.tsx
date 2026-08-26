"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      router.replace("/visao-geral");
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);

  // Brief loading state while determining auth
  return (
    <div className="flex min-h-screen items-center justify-center bg-carvao-profundo">
      <div className="h-8 w-8 rounded-full border-2 border-madeira border-t-brasa animate-spin" />
    </div>
  );
}
