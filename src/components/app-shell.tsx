"use client";

import type { ReactNode } from "react";
import AppSidebar from "@/components/app-sidebar";
import { TopHeader } from "@/components/top-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider defaultOpen className="min-h-screen">
      <AppSidebar />

      <SidebarInset className="flex flex-col min-h-screen">
        <TopHeader />
        <main className="flex-1 umss-page-padding">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
