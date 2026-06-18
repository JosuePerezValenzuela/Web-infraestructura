"use client";

import React, { createContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { API_BASE } from "@/lib/api";

export interface AuthUser {
  sub: string;
  name: string;
  email: string;
  preferred_username: string;
  given_name: string;
  family_name: string;
  picture: string | null;
  roles: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  authenticated: boolean;
  loading: boolean;
  login: () => void;
  logout: () => void;
  checkSession: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authenticated, setAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const pathname = usePathname();

  const login = () => {
    // Redirigir al endpoint de login del BFF (Keycloak SSO)
    window.location.href = `${API_BASE}/auth/login`;
  };

  const logout = async () => {
    try {
      const res = await apiFetch<{ url?: string }>("/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (res?.url) {
        setUser(null);
        setAuthenticated(false);
        window.location.href = res.url;
        return;
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
      setUser(null);
      setAuthenticated(false);
      window.location.href = "/";
    }
  };

  const checkSession = async () => {
    try {
      setLoading(true);
      const data = await apiFetch<{ authenticated: boolean; user: AuthUser }>("/auth/me", {
        credentials: "include",
      });

      if (data.authenticated && data.user) {
        setUser(data.user);
        setAuthenticated(true);
      } else {
        setUser(null);
        setAuthenticated(false);
      }
    } catch (error: any) {
      // Si la sesión no es válida (401), limpiamos el estado del usuario
      setUser(null);
      setAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const silentCheckSession = async () => {
    try {
      const data = await apiFetch<{ authenticated: boolean; user: AuthUser }>("/auth/me");
      if (data.authenticated && data.user) {
        setUser(data.user);
        setAuthenticated(true);
      } else {
        setUser(null);
        setAuthenticated(false);
      }
    } catch (error) {
      setUser(null);
      setAuthenticated(false);
    }
  };

  // Validar la sesión una única vez cuando la app se monta en el cliente
  useEffect(() => {
    void checkSession();
  }, []);

  // Mantener la sesión activa (heartbeat) y refrescar tokens en el BFF periódicamente
  useEffect(() => {
    if (!authenticated) return;

    const interval = setInterval(() => {
      void silentCheckSession();
    }, 4 * 60 * 1000); // Cada 4 minutos

    return () => clearInterval(interval);
  }, [authenticated]);

  // Route Guard a nivel de cliente para proteger rutas en /dashboard
  useEffect(() => {
    if (!loading && !authenticated && pathname.startsWith("/dashboard")) {
      // Redirigir a la página inicial cuando no está autenticado
      window.location.href = "/";
    }
  }, [loading, authenticated, pathname]);

  const isProtectedRoute = pathname.startsWith("/dashboard");
  const shouldShowLoading = loading && isProtectedRoute;
  const shouldBlockContent = !loading && !authenticated && isProtectedRoute;

  return (
    <AuthContext.Provider
      value={{
        user,
        authenticated,
        loading,
        login,
        logout,
        checkSession,
      }}
    >
      {shouldShowLoading || shouldBlockContent ? (
        <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            <p className="text-sm font-medium text-muted-foreground">
              {shouldBlockContent ? "Redirigiendo a la página de inicio..." : "Verificando credenciales..."}
            </p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
