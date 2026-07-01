import { loginUser } from "../../utils/auth";
import type { UserCreateDto, User } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// Reutilizamos el concepto del helper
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

window.handleRegister = async (event: Event) => {
  event.preventDefault();
  toggleError("register-error"); // Limpiamos errores previos

  // Construcción del DTO
  const newUser: UserCreateDto = {
    name: (document.getElementById("reg-name") as HTMLInputElement).value,
    lastName: (document.getElementById("reg-lastname") as HTMLInputElement)
      .value,
    email: (document.getElementById("reg-email") as HTMLInputElement).value,
    phone: (document.getElementById("reg-phone") as HTMLInputElement).value,
    password: (document.getElementById("reg-password") as HTMLInputElement)
      .value,
    role: "USUARIO", // Restricción de negocio: los registros públicos siempre son clientes
  };

  try {
    const createdUser = await fetchAPI<User>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(newUser),
    });

    // Auto-login: iniciamos sesión inmediatamente tras el registro exitoso
    loginUser(createdUser);

    window.history.pushState({}, "", "/home");
    window.dispatchEvent(new Event("popstate"));
  } catch (error: any) {
    toggleError("register-error", error.message);
  }
};

export function renderRegister(): string {
  return `
    <div class="min-h-screen flex items-center justify-center bg-green-900 py-12 px-4 sm:px-6 lg:px-8">
      <div class="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        
        <div class="text-center mb-6">
          <h1 class="text-3xl font-bold text-orange-600">🍕 Food Store</h1>
          <p class="text-gray-500 mt-2">Crea tu cuenta nueva</p>
        </div>

        <div id="register-error" class="hidden mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-md border border-red-200 text-center font-medium">
        </div>

        <form class="space-y-4" onsubmit="handleRegister(event)">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700">Nombre</label>
              <input type="text" maxlength="50" minlength="2" id="reg-name" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" placeholder="Juan" required>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700">Apellido</label>
              <input type="text" id="reg-lastname" maxlength="50" minlength="2" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" placeholder="Perez" required>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" id="reg-email" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" placeholder="juan.perez@email.com" required>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Celular (Opcional)</label>
            <input type="tel" id="reg-phone" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" placeholder="Ej: 11 123 4567">
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" id="reg-password" minlength="6" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 border" required>
          </div>

          <button type="submit" class="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 cursor-pointer transition">
            Registrarme
          </button>
        </form>

        <div class="mt-4 text-center text-sm text-gray-600">
          ¿Ya tienes cuenta? <a href="#" onclick="event.preventDefault(); window.history.pushState({}, '', '/login'); window.dispatchEvent(new Event('popstate'));" class="font-medium text-orange-600 hover:text-orange-500">Ingresa aquí</a>
        </div>

      </div>
    </div>
  `;
}
