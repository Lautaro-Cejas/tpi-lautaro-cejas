import { renderStoreNavbar } from "../../components/StoreNavbar";
import { getCurrentUser, updateCurrentUser } from "../../utils/auth";
import type { UserEditDto, User } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- UTILIDADES ---

// Helper para evitar repetir el casteo de TypeScript y extraer el valor limpio
const getInputValue = (id: string): string => {
  const input = document.getElementById(id) as HTMLInputElement | null;
  return input ? input.value.trim() : "";
};

// Helper para re-renderizar la vista actual y resetear los inputs a su estado original
const reRenderProfileView = () => {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (app) app.innerHTML = renderClientProfile();
};

// --- CONTROLADORES DE EVENTOS ---

window.handleProfileUpdate = async (event: Event) => {
  event.preventDefault();

  const user = getCurrentUser();
  if (!user) return;

  // Recolección de datos
  const updateData: UserEditDto = {
    name: getInputValue("prof-name"),
    lastName: getInputValue("prof-lastname"),
    phone: getInputValue("prof-phone"),
    email: getInputValue("prof-email"),
  };

  // Validación de contraseña (si el usuario decidió cambiarla)
  const password = getInputValue("prof-password");

  if (password) {
    if (password.length < 6) {
      window.showAlert(
        "Error de validación",
        "La nueva contraseña debe tener al menos 6 caracteres.",
        true,
        false,
      );
      return;
    }
    updateData.password = password;
  }

  // Envío al Backend
  try {
    const updatedUser = await fetchAPI<User>(`/api/auth/users/${user.id}`, {
      method: "PUT",
      body: JSON.stringify(updateData),
    });

    // Éxito: Actualizamos la sesión local y refrescamos la vista
    updateCurrentUser(updatedUser);

    window.showAlert(
      "¡Perfil Actualizado!",
      "Tus datos se guardaron correctamente.",
      false,
      false,
    );

    // Disparamos el evento para que el enrutador recargue toda la página (actualizando el Navbar también)
    window.dispatchEvent(new Event("popstate"));
  } catch (error: any) {
    // Error: Mostramos la alerta y restauramos los inputs a sus valores originales
    window.showAlert("No se pudo actualizar", error.message, true, false);

    reRenderProfileView();
  }
};

// --- RENDERIZADO DE LA VISTA ---

export function renderClientProfile(): string {
  const user = getCurrentUser();
  if (!user) return "";

  return `
    <div class="min-h-screen bg-gray-50 pb-12">
      ${renderStoreNavbar("profile")}

      <main class="max-w-3xl mx-auto px-4 py-8 md:py-12">
        <header class="mb-8">
            <h1 class="text-3xl font-black text-gray-900 flex items-center gap-3">
                <span class="icon-[heroicons--user-circle] w-10 h-10 text-orange-500 block"></span>
                Mi Perfil
            </h1>
            <p class="text-gray-500 mt-2 ml-14">Administrá tu información personal y credenciales de acceso.</p>
        </header>
        
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <form onsubmit="window.handleProfileUpdate(event)" class="p-6 md:p-10 space-y-8">
                
                <div>
                    <h3 class="text-lg font-bold text-gray-800 border-b border-gray-100 pb-2 mb-6">Datos Personales</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-1">Nombre <span class="text-red-500">*</span></label>
                            <input type="text" id="prof-name" value="${user.name}" required
                                class="w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-1">Apellido <span class="text-red-500">*</span></label>
                            <input type="text" id="prof-lastname" value="${user.lastName}" required
                                class="w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition">
                        </div>
                    </div>
                </div>

                <div>
                    <h3 class="text-lg font-bold text-gray-800 border-b border-gray-100 pb-2 mb-6">Datos de Contacto</h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-1">Correo Electrónico <span class="text-red-500">*</span></label>
                            <input type="email" id="prof-email" value="${user.email}" required
                                class="w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition">
                        </div>
                        <div>
                            <label class="block text-sm font-bold text-gray-700 mb-1">Celular / Teléfono</label>
                            <input type="tel" id="prof-phone" value="${user.phone || ""}" placeholder="Ej: 388 1234567"
                                class="w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition">
                        </div>
                    </div>
                </div>

                <div class="bg-orange-50 p-6 rounded-xl border border-orange-100">
                    <h3 class="text-lg font-bold text-orange-900 mb-4 flex items-center">
                        <span class="icon-[heroicons--lock-closed] w-5 h-5 mr-2"></span> Seguridad
                    </h3>
                    <div>
                        <label class="block text-sm font-bold text-orange-800 mb-1">Nueva Contraseña</label>
                        <input type="password" id="prof-password" placeholder="••••••••"
                            class="w-full md:w-1/2 border border-orange-200 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-white transition">
                        <p class="text-xs font-medium text-orange-700 mt-2 opacity-80">
                            Mínimo 6 caracteres. Si no deseás cambiar tu contraseña actual, dejá este campo completamente vacío.
                        </p>
                    </div>
                </div>

                <div class="flex justify-end pt-4">
                    <button type="submit" class="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-8 rounded-lg transition shadow-md cursor-pointer flex items-center">
                        <span class="icon-[heroicons--check-circle] w-5 h-5 mr-2"></span> Guardar Cambios
                    </button>
                </div>
            </form>
        </div>
      </main>
    </div>
  `;
}
