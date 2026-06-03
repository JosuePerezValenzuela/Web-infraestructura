"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarFooter,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_GROUPS } from "@/config/nav";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function AppSidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { state, setOpen } = useSidebar();
  const collapsed = state === "collapsed";
  const [logoError, setLogoError] = useState(false);

  return (
    <Sidebar
      collapsible="icon"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className={cn("border-r border-border bg-sidebar text-sidebar-foreground", className)}
    >
      <SidebarHeader className="border-b border-border/80 bg-sidebar px-3 py-4 text-sidebar-foreground">
        <div className={cn("flex items-center gap-2.5", collapsed ? "justify-center px-1" : "px-2") }>
          <div className="relative inline-flex shrink-0 items-center justify-center">
            {logoError ? (
              <span className="text-xs font-semibold text-primary">
                UMSS
              </span>
            ) : (
              <Image
                src="/logo_UMSS.png"
                alt="UMSS"
                width={36}
                height={36}
                priority={process.env.NODE_ENV === "production"}
                onError={() => setLogoError(true)}
              />
            )}
          </div>
          {!collapsed ? (
            <div className="leading-tight">
              <p className="text-xl font-black tracking-[0.22em] text-primary">UMSS</p>
            </div>
          ) : null}
        </div>
      </SidebarHeader>

<SidebarContent className="flex-1 overflow-y-auto bg-sidebar px-2 py-4 text-sidebar-foreground">
        <div className={cn("mt-3 flex flex-col", collapsed ? "px-1" : "px-2")}>
          {NAV_GROUPS.map((group) => {
            const Icon = group.icon;
            const isActive = pathname.startsWith(group.href);

            return (
              <SidebarGroup key={group.label} className="px-0">
                <SidebarGroupLabel className="sr-only">{group.label}</SidebarGroupLabel>
                <Link
                  href={group.href}
                  className={cn(
                    "umss-sidebar-item group flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-ring",
                    isActive ? "umss-sidebar-item-active font-bold" : "",
                    collapsed ? "justify-center px-2 py-3.5" : "mx-2 px-4 py-3"
                  )}
                >
                  {Icon ? (
                    <Icon className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  ) : null}
                  {!collapsed ? <span className="truncate">{group.label}</span> : null}
                </Link>
              </SidebarGroup>
            );
          })}
        </div>
      </SidebarContent>

      <SidebarFooter className={cn(
        "border-t border-border/80 bg-sidebar text-xs text-muted-foreground",
        collapsed ? "p-2 flex items-center justify-center" : "px-3 py-3"
      )}>
        {collapsed ? (
          <span className="font-semibold text-center tracking-wider text-[10px]">UMSS</span>
        ) : (
          <div className="px-2">
            <p className="font-medium text-foreground">Infraestructura UMSS</p>
            <p className="text-[11px] text-muted-foreground">Gestión de campus, facultades y bloques</p>
          </div>
        )}
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
