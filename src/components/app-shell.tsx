"use client";

import type { ReactNode } from "react";
import AppSidebar from "@/components/app-sidebar";
import { TopHeader } from "@/components/top-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <TopHeader />
      <div className="flex-1 flex overflow-hidden">
        <SidebarProvider defaultOpen={false} className="min-h-0 flex-1">
          <AppSidebar />

          <SidebarInset className="flex flex-col min-h-0 flex-1 overflow-auto">
            <main className="flex-1 umss-page-padding">
              {children}
            </main>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </div>
  );
}
