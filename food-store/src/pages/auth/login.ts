import { loginUser } from "../../utils/auth";
import type { LoginDto, User } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- UTILIDADES ---
// Centralizamos la lógica para mostrar/ocultar errores en la interfaz
const toggleError = (containerId: string, message: string | null = null) => {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (message) {
    container.textContent = message;
    container.classList.remove("hidden");
  } else {
    container.classList.add("hidden");
  }
};

window.handleLogin = async (event: Event) => {
  event.preventDefault();
  toggleError("login-error"); // Limpiamos errores previos

  const email = (document.getElementById("email") as HTMLInputElement).value;
  const password = (document.getElementById("password") as HTMLInputElement)
    .value;

  const credentials: LoginDto = { email, password };

  try {
    const user = await fetchAPI<User>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials)
    });

    // Persistencia de la sesión
    loginUser(user);

    // Redirección dinámica basada en el rol del usuario
    const redirectPath = user?.role === "ADMIN" ? "/admin" : "/home";
    window.history.pushState({}, "", redirectPath);
    window.dispatchEvent(new Event("popstate"));
  } catch (error: any) {
    toggleError("login-error", error.message);
  }
};

export function renderLogin(): string {
  return `
    <div class="min-h-screen flex items-center justify-center bg-green-900">
      <div class="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        
        <div class="text-center mb-6">
          <h1 class="text-3xl font-bold text-orange-600">🍕 Food Store</h1>
          <p class="text-gray-500 mt-2">Ingresa a tu cuenta</p>
        </div>

        <div id="login-error" class="hidden mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200 text-center font-medium">
        </div>

        <form id="loginForm" class="space-y-4" onsubmit="handleLogin(event)">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" id="email" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" placeholder="tu@email.com" required>
          </div>
          
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" id="password" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" required>
          </div>

          <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 cursor-pointer transition">
            Ingresar
          </button>
        </form>

        <div class="mt-4 text-center text-sm text-gray-600">
          ¿No tienes cuenta? <a href="#" onclick="event.preventDefault(); window.history.pushState({}, '', '/register'); window.dispatchEvent(new Event('popstate'));" class="font-medium text-orange-600 hover:text-orange-500">Regístrate</a>
        </div>

      </div>
    </div>
  `;
}
