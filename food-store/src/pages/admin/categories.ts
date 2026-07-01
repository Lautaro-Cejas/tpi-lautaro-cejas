import { renderAdminSidebar } from "../../components/AdminSidebar";
import type { Category, CategoryCreateDto } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- ESTADO GLOBAL ---
let categories: Category[] = [];
let editingId: number | null = null;

// --- UTILIDADES ---

// Helper para limpiar y cerrar el modal
const resetAndCloseModal = () => {
  const modal = document.getElementById("categoryModal");
  modal?.classList.add("hidden");
  editingId = null;
};

// --- RENDERIZADO DE LA VISTA ---

function renderCategoriesTable() {
  const tbody = document.getElementById("categories-tbody");
  if (!tbody) return;

  if (categories.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-gray-500 font-medium">No hay categorías registradas en el sistema.</td></tr>`;
    return;
  }

  tbody.innerHTML = categories
    .map(
      (cat) => `
    <tr class="hover:bg-gray-50 transition-colors border-b border-gray-100">
      <td class="px-6 py-4 text-sm text-gray-500 font-medium">#${cat.id}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="h-10 w-10 bg-orange-100 rounded-lg flex items-center justify-center text-orange-500">
           <span class="icon-[heroicons--folder] w-5 h-5"></span>
        </div>
      </td>
      <td class="px-6 py-4 font-medium text-gray-900 w-full">
        ${cat.name}
        ${cat.description ? `<p class="text-xs text-gray-500 font-normal mt-1 line-clamp-1">${cat.description}</p>` : ""}
      </td>
      <td class="px-6 py-4 text-right text-sm font-medium whitespace-nowrap">
        <button onclick="openCategoryModal(${cat.id})" class="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-md transition cursor-pointer mr-2" title="Editar">
          <span class="icon-[heroicons--pencil-square] w-5 h-5 align-middle block"></span>
        </button>
        <button onclick="deleteCategory(${cat.id})" class="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 p-2 rounded-md transition cursor-pointer" title="Eliminar">
          <span class="icon-[heroicons--trash] w-5 h-5 align-middle block"></span>
        </button>
      </td>
    </tr>
  `,
    )
    .join("");
}

// --- CONTROLADORES DEL MODAL ---

window.openCategoryModal = (id: number | null = null) => {
  editingId = id;
  const modal = document.getElementById("categoryModal");
  const title = document.getElementById("modal-title");

  const inName = document.getElementById("cat-name") as HTMLInputElement;
  const inDesc = document.getElementById(
    "cat-description",
  ) as HTMLTextAreaElement;

  // Precarga de datos según el modo (Edición o Creación)
  if (id) {
    const cat = categories.find((c) => c.id === id);
    if (title) title.textContent = "Editar Categoría";
    inName.value = cat?.name || "";
    inDesc.value = cat?.description || "";
  } else {
    if (title) title.textContent = "Nueva Categoría";
    inName.value = "";
    inDesc.value = "";
  }

  modal?.classList.remove("hidden");
};

window.closeCategoryModal = resetAndCloseModal;

// --- OPERACIONES CRUD ---

window.saveCategory = async (event: Event) => {
  event.preventDefault();

  const payload: CategoryCreateDto = {
    name: (
      document.getElementById("cat-name") as HTMLInputElement
    ).value.trim(),
    description: (
      document.getElementById("cat-description") as HTMLTextAreaElement
    ).value.trim(),
  };

  const url = editingId ? `/api/categories/${editingId}` : "/api/categories";
  const method = editingId ? "PUT" : "POST";

  try {
    await fetchAPI(url, {
      method,
      body: JSON.stringify(payload),
    });

    await initAdminCategories();
    window.showAlert(
      "Éxito",
      `Categoría ${editingId ? "actualizada" : "creada"} correctamente.`,
      false,
      false,
    );
    resetAndCloseModal();
  } catch (error: any) {
    window.showAlert("No se pudo guardar", error.message, true, false);
  }
};

window.deleteCategory = async (id: number) => {
  const isConfirmed = await window.showConfirm(
    "Eliminar Categoría",
    "¿Estás seguro? Los productos que pertenezcan a esta categoría podrían verse afectados.",
  );

  if (!isConfirmed) return;

  try {
    await fetchAPI(`/api/categories/${id}`, {
      method: "DELETE",
    });

    await initAdminCategories();
    window.showAlert("Éxito", "Categoría eliminada con éxito.", false, false);
  } catch (error: any) {
    window.showAlert(
      "No se pudo eliminar",
      error.message,
      true,
      false,
    );
  }
};

// --- ESTRUCTURA PRINCIPAL DE LA VISTA ---

export function renderAdminCategories(): string {
  return `
    <div class="min-h-screen flex bg-gray-50 relative">
      ${renderAdminSidebar("categories")}

      <main class="flex-1 flex flex-col h-screen overflow-hidden">
        <header class="h-16 bg-white shadow-sm flex items-center justify-between px-8 flex-shrink-0 z-10">
          <h1 class="text-xl font-black text-gray-800 flex items-center">
             <span class="icon-[heroicons--folder] w-6 h-6 mr-2 text-gray-400"></span> Gestión de Categorías
          </h1>
          <button onclick="openCategoryModal()" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold transition shadow-sm cursor-pointer flex items-center">
            <span class="icon-[heroicons--plus-circle] w-5 h-5 mr-1"></span> Nueva Categoría
          </button>
        </header>

        <div class="p-8 flex-1 overflow-y-auto">
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-16">ID</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider w-16">Img</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Nombre y Descripción</th>
                  <th class="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody id="categories-tbody" class="bg-white divide-y divide-gray-100">
                <tr><td colspan="4" class="px-6 py-8 text-center text-gray-500">
                   <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-2"></div>
                   Cargando categorías...
                </td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <div id="categoryModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
          <div class="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 id="modal-title" class="text-xl font-bold text-gray-900">Nueva Categoría</h2>
            <button onclick="closeCategoryModal()" class="text-gray-400 hover:text-gray-600 transition cursor-pointer">
              <span class="icon-[heroicons--x-mark] w-6 h-6 block"></span>
            </button>
          </div>
          
          <form onsubmit="saveCategory(event)" class="p-6 space-y-4">
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Nombre <span class="text-red-500">*</span></label>
              <input type="text" id="cat-name" maxlength="100" minlength="2" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" required>
            </div>
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Descripción</label>
              <textarea id="cat-description" maxlength="500" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" rows="3"></textarea>
            </div>
            
            <div class="flex justify-end space-x-3 pt-4 border-t border-gray-100 mt-6">
              <button type="button" onclick="closeCategoryModal()" class="px-5 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-100 cursor-pointer transition">Cancelar</button>
              <button type="submit" class="px-5 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 cursor-pointer font-bold shadow-md transition">Guardar</button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}

// --- INICIALIZACIÓN ---

export async function initAdminCategories() {
  try {
    categories = await fetchAPI<Category[]>("/api/categories") || [];
    renderCategoriesTable();
  } catch (error) {
    const tbody = document.getElementById("categories-tbody");
    if (tbody)
      tbody.innerHTML = `<tr><td colspan="4" class="px-6 py-8 text-center text-red-500 font-bold">Error al conectar con el servidor</td></tr>`;
  }
}
