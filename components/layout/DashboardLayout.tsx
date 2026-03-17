"use client";

import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAuth } from "@/lib/auth-context";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-muted/40">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return null; // or redirect, but middleware handles basic protection
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background/95 backdrop-blur-sm">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex h-16 items-center border-b px-6 bg-card/80 backdrop-blur-md justify-between shadow-sm z-20 sticky top-0">
          <div className="flex items-center gap-3">
             <div className="h-8 w-1 bg-primary rounded-full hidden sm:block"></div>
             <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/60">
               {user.clinicName}
             </h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50 transition-all hover:bg-muted">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Clinic Code</span>
              <span className="font-mono text-xs font-semibold select-all">
                {user.clinicCode}
              </span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto bg-muted/30">
          <div className="mx-auto max-w-6xl w-full p-6 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
