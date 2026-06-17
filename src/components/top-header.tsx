"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  User, 
  LogOut, 
  ChevronDown, 
  ShieldAlert, 
  Check, 
  Settings,
  LogIn
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export function TopHeader() {
  const pathname = usePathname();
  const { user, authenticated, loading, login, logout } = useAuth();

  const [roles, setRoles] = useState<string[]>(["Usuario"]);
  const [rolActivo, setRolActivo] = useState<string>("Usuario");

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sincronizar roles desde el usuario de Keycloak
  useEffect(() => {
    if (user?.roles && user.roles.length > 0) {
      setRoles(user.roles);
      setRolActivo(user.roles[0]);
    } else {
      setRoles(["Usuario"]);
      setRolActivo("Usuario");
    }
  }, [user]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    if (isDropdownOpen) document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isDropdownOpen]);

  const getInitials = () => {
    if (!user?.name) return "U";
    const partes = user.name.trim().split(/\s+/);
    if (partes.length >= 2) {
      return `${partes[0].charAt(0)}${partes[1].charAt(0)}`.toUpperCase();
    }
    return partes[0].charAt(0).toUpperCase();
  };

  const getFirstName = () => {
    if (!user?.name) return "Usuario";
    return user.name.trim().split(/\s+/)[0];
  };

  return (
    <nav className="fixed top-0 left-0 w-full h-16 z-50 bg-white border-b border-gray-200 dark:bg-[#0b1120] dark:border-gray-800 transition-all duration-300">
      <div className={`w-full h-full px-6 lg:px-8 flex justify-between items-center transition-all duration-300 ${
        authenticated && !loading ? "md:pl-22" : "pl-6"
      }`}>
        
        {/* 🏛️ Identidad Visual Institucional */}
        <Link href="/" style={{ textDecoration: "none", borderBottom: "none" }} className="flex items-center gap-2 select-none group no-underline hover:no-underline">
          <div className="relative w-8 h-8 shrink-0">
            <img src="/umss1.png" alt="Escudo UMSS" className="w-full h-full object-contain" />
          </div>
          
          {/* Vista Escritorio / Tablet */}
          <div className="hidden sm:flex flex-col whitespace-nowrap transition-all duration-300" style={{ textDecoration: "none", borderBottom: "none" }}>
            <span className="text-xs font-black text-[#001B47] dark:text-white leading-none tracking-wide" style={{ textDecoration: "none", borderBottom: "none" }}>
              UNIVERSIDAD
            </span>
            <span className="text-[11px] font-bold text-[#BC000C] leading-tight tracking-wider mt-0.5" style={{ textDecoration: "none", borderBottom: "none" }}>
              SAN SIMÓN
            </span>
          </div>

          {/* Vista Móvil */}
          <span className="text-sm font-roboto font-black text-[#001B47] dark:text-white whitespace-nowrap sm:hidden" style={{ textDecoration: "none", borderBottom: "none" }}>
            SAN <span className="text-[#BC000C] font-extrabold" style={{ textDecoration: "none", borderBottom: "none" }}>SIMÓN</span>
          </span>
        </Link>

        {/* Controles de Navegación */}
        <div className="flex items-center gap-6 sm:gap-8">
          <div className="hidden md:flex items-center gap-6">
            <Link 
              href="/" 
              style={{ 
                textDecoration: "none", 
                borderBottom: pathname === "/" ? "2px solid #BC000C" : "2px solid transparent" 
              }}
              className={cn(
                "text-sm font-medium transition-colors pb-1",
                pathname === "/" 
                  ? "text-[#001B47] dark:text-white" 
                  : "text-gray-700 dark:text-gray-300 hover:text-[#001B47] dark:hover:text-white"
              )}
            >
              Inicio
            </Link>
            <Link 
              href="/#contacto" 
              style={{ 
                textDecoration: "none", 
                borderBottom: "2px solid transparent" 
              }}
              className="text-sm text-gray-700 dark:text-gray-300 font-medium hover:text-[#001B47] dark:hover:text-white transition-colors pb-1"
            >
              Contacto
            </Link>
          </div>

          {/* Menú de Usuario Dinámico */}
          {authenticated && !loading && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-3 pl-1.5 pr-3 py-1.5 rounded-full border border-gray-200/60 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-[#0b1120] hover:shadow-sm hover:border-gray-300 dark:hover:border-slate-700 transition-all cursor-pointer active:scale-98 select-none"
              >
                <div className="relative shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#002855] to-[#003770] flex items-center justify-center text-white text-xs font-bold shadow-inner shrink-0">
                    {getInitials()}
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#0b1120] rounded-full animate-pulse" />
                </div>

                <div className="hidden sm:flex flex-col text-left max-w-[130px] gap-0.5">
                  <span className="text-xs font-bold text-[#001B47] dark:text-gray-100 truncate leading-tight tracking-tight">
                    {getFirstName()}
                  </span>
                  <span className="inline-flex items-center w-fit px-2 py-0.5 rounded-md text-[9px] font-extrabold tracking-wider uppercase bg-[#BC000C]/10 text-[#BC000C] dark:bg-[#BC000C]/20 dark:text-red-400 leading-none">
                    {rolActivo}
                  </span>
                </div>

                <ChevronDown className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-300 ${
                  isDropdownOpen ? "rotate-180" : "rotate-0"
                }`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 bg-white dark:bg-[#0b1120] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl z-50 py-2 divide-y divide-gray-100 dark:divide-gray-800 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-3">
                    <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-wider">Sesión Iniciada</p>
                    <p className="text-sm font-black text-[#001B47] dark:text-white mt-1 break-words whitespace-normal">
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 break-all whitespace-normal">
                      {user.email}
                    </p>
                  </div>

                  {roles && roles.length > 1 && (
                    <div className="px-3 py-2.5">
                      <p className="text-[10px] text-gray-400 dark:text-gray-500 uppercase font-bold tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-[#BC000C]" /> Cambiar de Rol
                      </p>
                      <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                        {roles.map((rol) => {
                          const isSelected = rol === rolActivo;
                          return (
                            <button
                              key={rol}
                              onClick={() => {
                                setRolActivo(rol);
                                setIsDropdownOpen(false);
                              }}
                              className={`w-full flex items-center justify-between text-xs font-semibold rounded-lg px-2.5 py-2 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-[#eff6ff] dark:bg-slate-800/80 text-[#002855] dark:text-blue-400 font-bold"
                                  : "text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800/50 hover:text-[#001B47] dark:hover:text-white"
                              }`}
                            >
                              <span className="uppercase tracking-tight truncate">{rol}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-1" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="px-2 py-1.5">
                    <Link
                      href="#perfil"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full flex items-center gap-3 text-sm font-bold text-[#001B47] dark:text-gray-300 rounded-lg px-3 py-2.5 transition-all hover:bg-[#eff6ff] dark:hover:bg-slate-800 hover:text-[#003770] dark:hover:text-white"
                    >
                      <User className="w-4 h-4 text-[#003770] dark:text-blue-400" />
                      <span>Mi Perfil</span>
                    </Link>
                    
                    <Link
                      href="#configuracion"
                      onClick={() => setIsDropdownOpen(false)}
                      className="w-full flex items-center gap-3 text-sm font-bold text-[#001B47] dark:text-gray-300 rounded-lg px-3 py-2.5 transition-all hover:bg-[#eff6ff] dark:hover:bg-slate-800 hover:text-[#003770] dark:hover:text-white"
                    >
                      <Settings className="w-4 h-4 text-[#003770] dark:text-blue-400" />
                      <span>Ajustes</span>
                    </Link>
                  </div>

                  <div className="px-2 pt-1.5">
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-3 text-sm font-bold text-[#BC000C] hover:text-[#870009] hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg px-3 py-2.5 transition-all cursor-pointer active:scale-98"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={login}
              className="inline-flex items-center justify-center rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-primary cursor-pointer"
              title="Iniciar sesión"
            >
              <LogIn className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
