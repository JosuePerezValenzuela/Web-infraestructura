"use client";

import { useContext } from "react";
import { AuthContext } from "@/providers/auth-provider";

/**
 * Hook para consumir el estado de autenticación de forma simple en cualquier componente
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }
  
  return context;
}
