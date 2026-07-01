import { getCurrentUser } from "./auth";

export async function fetchAPI<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  const user = getCurrentUser();
  
  // Inyectamos headers por defecto (como el rol para seguridad)
  const headers: HeadersInit = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(user ? { "X-Role": user.role } : {}),
    ...options.headers,
  };

  const response = await fetch(endpoint, { ...options, headers });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    // Parseo automático de errores @Valid de Spring Boot
    if (errorData.errors) {
      throw new Error(Object.values(errorData.errors).join("\n"));
    }
    throw new Error(errorData.message || "Error inesperado en el servidor");
  }

  // Si es un DELETE (que a veces no devuelve body), evitamos el error de parseo
  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return null;
  }

  return response.json();
}