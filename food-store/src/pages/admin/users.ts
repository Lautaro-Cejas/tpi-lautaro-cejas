import { renderAdminSidebar } from "../../components/AdminSidebar";
import type { User } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";
import { getCurrentUser } from "../../utils/auth";

// --- ESTADO GLOBAL ---
let users: User[] = [];

// --- UTILIDADES ---

// Extrae la primera letra del nombre para usarla como avatar
const getUserInitial = (name: string): string => {
  return name && name.length > 0 ? name.charAt(0).toUpperCase() : "?";
};

// Devuelve las clases CSS del badge según el rol
const getRoleBadgeClasses = (role: string): string => {
  return role === "ADMIN"
    ? "bg-purple-100 text-purple-800 border-purple-200"
    : "bg-green-100 text-green-800 border-green-200";
};

// --- CONTROLADOR DE ELIMINACIÓN ---

window.deleteAdminUser = async (id: number) => {
  const currentAdmin = getCurrentUser();

  // Regla de negocio: Evitar auto-eliminación
  if (currentAdmin && currentAdmin.id === id) {
    window.showAlert(
      "Acción denegada",
      "No podés eliminar tu propia cuenta de administrador.",
      true,
      false,
    );
    return;
  }

  const isConfirmed = await window.showConfirm(
    "Eliminar Usuario",
    "¿Estás seguro de que deseas eliminar este usuario? Esta acción no se puede deshacer.",
  );

  if (!isConfirmed) return;

  try {
    await fetchAPI(`/api/auth/users/${id}`, {
      method: "DELETE",
    });

    window.showAlert(
      "¡Usuario Eliminado!",
      "El usuario ha sido dado de baja correctamente.",
      false,
      false,
    );
    await initAdminUsers(); // Refrescar la tabla
  } catch (error: any) {
    window.showAlert("Error", error.message, true, false);
  }
};

// --- RENDERIZADO DE LA VISTA ---

function renderUsersTable() {
  const tbody = document.getElementById("users-tbody");
  if (!tbody) return;

  if (users.length === 0) {
    tbody.innerHTML = `<tr><td colSpan="6" class="px-6 py-8 text-center text-gray-500 font-medium">No hay usuarios registrados.</td></tr>`;
    return;
  }

  tbody.innerHTML = users
    .map(
      (user) => `
    <tr class="hover:bg-gray-50 transition border-b border-gray-100 last:border-0">
      <td class="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-500">#${user.id}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center">
            <div class="h-9 w-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-black mr-3 border border-orange-200 shadow-sm">
                ${getUserInitial(user.name)}
            </div>
            <div>
               <div class="text-sm font-bold text-gray-900">${user.name} ${user.lastName}</div>
            </div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">${user.email}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600">${user.phone || "<span class='text-gray-400 italic'>No provisto</span>"}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-3 py-1 inline-flex text-xs font-black uppercase tracking-wider rounded-full border ${getRoleBadgeClasses(user.role)}">
          ${user.role}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <button onclick="window.deleteAdminUser(${user.id})" class="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 transition flex items-center ml-auto cursor-pointer p-2 rounded-md" title="Eliminar cuenta">
          <span class="icon-[heroicons--trash] w-5 h-5 block"></span>
        </button>
      </td>
    </tr>
  `,
    )
    .join("");
}

// --- ESTRUCTURA PRINCIPAL DE LA VISTA ---

export function renderAdminUsers(): string {
  return `
    <div class="flex h-screen bg-gray-50">
      ${renderAdminSidebar("users")}
      
      <main class="flex-1 flex flex-col overflow-hidden">
          
          <header class="h-16 bg-white shadow-sm flex items-center px-8 flex-shrink-0 z-10 border-b border-gray-200">
            <h1 class="text-xl font-black text-gray-800 flex items-center">
              <span class="icon-[heroicons--users] w-6 h-6 mr-2 text-gray-400"></span> Gestión de Usuarios
            </h1>
          </header>

        <div class="p-8 flex-1 overflow-y-auto">

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Usuario</th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Email</th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Celular</th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Rol</th>
                    <th scope="col" class="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                </thead>
                <tbody id="users-tbody" class="bg-white divide-y divide-gray-100">
                    <tr>
                        <td colspan="6" class="px-6 py-10 text-center text-gray-500">
                            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-3"></div>
                            Cargando lista de usuarios...
                        </td>
                    </tr>
                </tbody>
                </table>
            </div>
          </div>

        </div>

      </main>
    </div>
  `;
}

// --- INICIALIZACIÓN ---

export async function initAdminUsers() {
  try {
    users = await fetchAPI<User[]>("/api/auth/users") || [];
    renderUsersTable();
  } catch (error: any) {
    const tbody = document.getElementById("users-tbody");
    if (tbody) {
      tbody.innerHTML = `<tr><td colSpan="6" class="px-6 py-8 text-center text-red-600 font-bold bg-red-50">${error.message}</td></tr>`;
    }
  }
}
