"use client";

import type { ReactNode } from "react";
import AppSidebar from "@/components/app-sidebar";
import { TopHeader } from "@/components/top-header";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <TopHeader />
      <div className="flex-1 flex pt-16 min-h-0 overflow-hidden">
        <AppSidebar />
        <main className="flex-1 overflow-auto umss-page-padding pb-20 md:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
