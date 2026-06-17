"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, LayoutGrid } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { NAV_GROUPS } from "@/config/nav";

export default function AppSidebar() {
  const [isHovered, setIsHovered] = useState(false);
  const { authenticated, loading, logout } = useAuth();
  const pathname = usePathname();

  if (loading || !authenticated) return null;

  return (
    <>
      {/* 1. COMPORTAMIENTO MÓVIL */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white dark:bg-[#0b1120] border-t border-gray-200 dark:border-gray-800 z-50 flex justify-around items-center px-2 shadow-lg">
        {NAV_GROUPS.map((item) => {
          const Icon = item.icon || LayoutGrid;
          // Si es el dashboard, comparamos exactamente. Si no, verificamos prefijos.
          const isActive = item.href === "/dashboard/campus" 
            ? pathname === item.href 
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex flex-col items-center justify-center grow py-1 rounded-xl transition-all ${
                isActive ? "text-[#002855] dark:text-blue-400 font-bold scale-105" : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : "stroke-2"}`} />
              <span className="text-[10px] mt-1 tracking-tight truncate max-w-17.5">{item.label.split(" ")[0]}</span>
            </Link>
          );
        })}
        
        <button 
          onClick={logout} 
          className="flex flex-col items-center justify-center grow py-1 text-[#BC000C] rounded-xl cursor-pointer" 
          title="Cerrar Sesión"
        >
          <LogOut className="w-5 h-5 stroke-2" />
          <span className="text-[10px] mt-1 tracking-tight">Salir</span>
        </button>
      </div>

      {/* 2. COMPORTAMIENTO ESCRITORIO */}
      <div className="hidden md:block w-16 shrink-0 transition-all duration-300 ease-in-out" />

      <aside 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`hidden md:block fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] overflow-hidden transition-all duration-300 ease-in-out bg-white border-r border-gray-200 dark:bg-[#0b1120] dark:border-gray-800 ${
          isHovered ? "w-64 shadow-2xl" : "w-16"
        }`}
      >
        <div className="h-full px-3 py-4 flex flex-col justify-between">
          <div className="flex flex-col">
            
            {/* 💻 Identidad Dinámica del Sistema */}
            <div className={`flex items-center border-b border-gray-100 dark:border-gray-800/50 pb-2 transition-all duration-300 ${
              isHovered ? "gap-3 px-3" : "justify-center px-0"
            }`}>
              <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                <img src="/umss1.png" alt="Escudo UMSS" className="w-full h-full object-contain" />
              </div>
              <div className={`flex flex-col whitespace-nowrap transition-all duration-300 ${
                isHovered ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none absolute"
              }`}>
                <span className="text-xs font-black text-[#001B47] dark:text-white leading-none uppercase tracking-wide">
                  Info. Académica
                </span>
                <span className="text-[11px] font-bold text-[#BC000C]">SAN SIMÓN</span>
              </div>
            </div>

            {/* Links del Menú */}
            <div className="mt-4">
              <p className={`px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider transition-all duration-200 ${
                isHovered ? "opacity-100 max-h-6 mb-2" : "opacity-0 max-h-0 overflow-hidden mb-0"
              }`}>
                Menú
              </p>
              <ul className="space-y-1">
                {NAV_GROUPS.map((item) => {
                  const Icon = item.icon || LayoutGrid;
                  // Si es el dashboard, comparamos exactamente. Si no, verificamos prefijos.
                  const isActive = item.href === "/dashboard/campus" 
                    ? pathname === item.href 
                    : pathname.startsWith(item.href);

                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`w-full flex items-center text-sm font-bold rounded-lg transition-all duration-200 group py-3 ${
                          isHovered ? "px-3 justify-start gap-3" : "px-0 justify-center"
                        } ${isActive ? "bg-[#002855] text-white" : "text-[#001B47] dark:text-gray-300 hover:bg-[#eff6ff] dark:hover:bg-slate-800"}`}
                      >
                        <Icon className={`w-5 h-5 shrink-0 transition-colors ${
                          isActive ? "text-white" : "text-[#003770] dark:text-blue-400 group-hover:text-[#BC000C]"
                        }`} />
                        <span className={`whitespace-nowrap transition-all duration-300 ${isHovered ? "opacity-100" : "opacity-0 absolute pointer-events-none"}`}>
                          {item.label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Botón de Logout */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
            <button 
              onClick={logout} 
              className={`w-full flex items-center text-sm font-bold text-[#BC000C] hover:text-[#870009] hover:bg-red-50 dark:hover:bg-red-950/30 py-3 rounded-lg transition-all cursor-pointer ${
                isHovered ? "px-3 justify-start gap-3" : "px-0 justify-center"
              }`}
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span className={`whitespace-nowrap ${isHovered ? "opacity-100" : "opacity-0 absolute"}`}>CERRAR SESIÓN</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
