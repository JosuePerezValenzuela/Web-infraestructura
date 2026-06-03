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
        <main className="flex-1 px-4 py-6 md:px-6 lg:px-8 xl:px-10">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
