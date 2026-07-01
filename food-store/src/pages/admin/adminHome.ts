import { renderAdminSidebar } from "../../components/AdminSidebar";
import type { Category, Product, Order, Status } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- UTILIDADES ---

// Helper para actualizar texto en el DOM de forma segura
const updateStat = (elementId: string, value: string | number) => {
  const el = document.getElementById(elementId);
  if (el) el.textContent = value.toString();
};

// Generador de colores para los badges de estado
const getStatusBadge = (status: Status | string) => {
  const badges: Record<string, string> = {
    PENDIENTE: "bg-yellow-100 text-yellow-800",
    CONFIRMADO: "bg-blue-100 text-blue-800",
    TERMINADO: "bg-green-100 text-green-800",
    CANCELADO: "bg-red-100 text-red-800",
  };
  return badges[status] || "bg-gray-100 text-gray-800";
};

// --- RENDERIZADO DE LA VISTA ---

export function renderAdminHome(): string {
  return `
    <div class="min-h-screen flex bg-gray-50">
      ${renderAdminSidebar("dashboard")}

      <main class="flex-1 flex flex-col overflow-hidden">
        <header class="h-16 bg-white shadow-sm flex items-center px-8 flex-shrink-0 z-10 border-b border-gray-200">
          <h1 class="text-xl font-black text-gray-800 flex items-center">
             <span class="icon-[heroicons--chart-pie] w-6 h-6 mr-2 text-gray-400"></span> Dashboard
          </h1>
        </header>

        <div class="p-8 flex-1 overflow-y-auto">
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-blue-500 hover:shadow-md transition">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="text-gray-500 text-sm font-bold uppercase tracking-wider">Categorías</h3>
                  <p id="categories-stat" class="text-3xl font-black text-gray-800 mt-2">...</p>
                </div>
                <div class="p-3 bg-blue-50 rounded-lg">
                    <span class="icon-[heroicons--folder] w-6 h-6 text-blue-500"></span>
                </div>
              </div>
            </div>
            
            <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-purple-500 hover:shadow-md transition">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="text-gray-500 text-sm font-bold uppercase tracking-wider">Productos Totales</h3>
                  <p id="total-products-stat" class="text-3xl font-black text-gray-800 mt-2">...</p>
                </div>
                <div class="p-3 bg-purple-50 rounded-lg">
                    <span class="icon-[heroicons--archive-box] w-6 h-6 text-purple-500"></span>
                </div>
              </div>
            </div>
            
            <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-green-500 hover:shadow-md transition">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="text-gray-500 text-sm font-bold uppercase tracking-wider">Disponibles</h3>
                  <p id="actives-products-stat" class="text-3xl font-black text-gray-800 mt-2">...</p>
                </div>
                <div class="p-3 bg-green-50 rounded-lg">
                    <span class="icon-[heroicons--check-badge] w-6 h-6 text-green-500"></span>
                </div>
              </div>
            </div>
            
            <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-200 border-l-4 border-l-orange-500 hover:shadow-md transition">
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="text-gray-500 text-sm font-bold uppercase tracking-wider">Total Pedidos</h3>
                  <p id="orders-stat" class="text-3xl font-black text-gray-800 mt-2">...</p>
                </div>
                <div class="p-3 bg-orange-50 rounded-lg">
                    <span class="icon-[heroicons--clipboard-document-list] w-6 h-6 text-orange-500"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-1 flex flex-col">
                <h3 class="text-lg font-bold text-gray-800 mb-6 flex items-center border-b pb-4">
                    <span class="icon-[heroicons--chart-pie] w-5 h-5 mr-2 text-gray-400"></span> Estado del Catálogo
                </h3>
                
                <div class="space-y-5 flex-1">
                    <div class="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <span class="text-gray-600 font-medium">Categorías Activas</span>
                        <span id="actives-cat-detail" class="font-bold text-gray-900 bg-white px-3 py-1 rounded shadow-sm">...</span>
                    </div>
                    <div class="flex justify-between items-center bg-green-50 p-3 rounded-lg border border-green-100">
                        <span class="text-green-800 font-medium">Prod. Activos / En Stock</span>
                        <span id="actives-prod-detail" class="font-bold text-green-700 bg-white px-3 py-1 rounded shadow-sm">...</span>
                    </div>
                    <div class="flex justify-between items-center bg-red-50 p-3 rounded-lg border border-red-100">
                        <span class="text-red-800 font-medium">Prod. Inactivos / Agotados</span>
                        <span id="inactives-prod-detail" class="font-bold text-red-700 bg-white px-3 py-1 rounded shadow-sm">...</span>
                    </div>
                </div>

                <div class="mt-8 space-y-3">
                    <button onclick="window.history.pushState({}, '', '/admin/categories'); window.dispatchEvent(new Event('popstate'));" 
                            class="w-full flex items-center justify-between px-4 py-3 text-sm bg-blue-50 text-blue-700 font-bold hover:bg-blue-100 rounded-lg transition cursor-pointer">
                        <span class="flex items-center"><span class="icon-[heroicons--folder] w-5 h-5 mr-2"></span> Gestionar Categorías</span>
                        <span class="icon-[heroicons--arrow-right] w-4 h-4"></span>
                    </button>
                    <button onclick="window.history.pushState({}, '', '/admin/products'); window.dispatchEvent(new Event('popstate'));" 
                            class="w-full flex items-center justify-between px-4 py-3 text-sm bg-purple-50 text-purple-700 font-bold hover:bg-purple-100 rounded-lg transition cursor-pointer">
                        <span class="flex items-center"><span class="icon-[heroicons--archive-box] w-5 h-5 mr-2"></span> Gestionar Productos</span>
                        <span class="icon-[heroicons--arrow-right] w-4 h-4"></span>
                    </button>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 lg:col-span-2 flex flex-col">
                <div class="flex justify-between items-center border-b pb-4 mb-4">
                    <h3 class="text-lg font-bold text-gray-800 flex items-center">
                        <span class="icon-[heroicons--chart-bar] w-5 h-5 mr-2 text-gray-400"></span> Pedidos por Estado
                    </h3>
                    <button onclick="window.history.pushState({}, '', '/admin/orders'); window.dispatchEvent(new Event('popstate'));" 
                            class="text-sm bg-orange-50 text-orange-600 hover:bg-orange-100 font-bold py-1.5 px-3 rounded-md cursor-pointer transition">
                        Ver panel completo
                    </button>
                </div>
                
                <div class="flex-1">
                    <ul id="orders-statuses-list" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <li class="col-span-full py-12 text-center text-gray-500 font-medium flex flex-col items-center">
                            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mb-3"></div>
                            Calculando estadísticas...
                        </li>
                    </ul>
                </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  `;
}

// --- INICIALIZACIÓN Y LÓGICA DE NEGOCIO ---

export async function initAdminHome() {
  try {
    // Petición paralela para optimizar tiempos de carga
    const [catRes, prodRes, ordRes] = await Promise.all([
      fetchAPI<Category[]>("/api/categories"),
      fetchAPI<Product[]>("/api/products"),
      fetchAPI<Order[]>("/api/orders"),
    ]);

    // Procesar Categorías
    const categories: Category[] = catRes || [];
    updateStat("categories-stat", categories.length);
    updateStat("actives-cat-detail", categories.length);

    // Procesar Productos
    const products: Product[] = prodRes || [];
    const actives = products.filter((p) => p.available).length;

    updateStat("total-products-stat", products.length);
    updateStat("actives-products-stat", actives);
    updateStat("actives-prod-detail", actives);
    updateStat("inactives-prod-detail", products.length - actives);

    // Procesar Pedidos
    const orders: Order[] = ordRes || [];
    updateStat("orders-stat", orders.length);

    const listEl = document.getElementById("orders-statuses-list");
    if (!listEl) return;

    if (orders.length === 0) {
      listEl.innerHTML =
        '<li class="col-span-full py-8 text-center text-gray-500 font-medium">No hay pedidos registrados en el sistema.</li>';
      return;
    }

    // Agrupar pedidos por estado usando reduce
    const statusesCount = orders.reduce(
      (acc, order) => {
        const status = order.status || "DESCONOCIDO";
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Renderizar la lista de estados
    listEl.innerHTML = Object.entries(statusesCount)
      .map(([status, quantity]) => {
        const badgeClass = getStatusBadge(status);
        const colorDot = badgeClass.split(" ")[0];

        return `
          <li class="flex justify-between items-center p-4 bg-gray-50 border border-gray-100 rounded-lg">
              <span class="font-bold text-gray-700 flex items-center gap-3">
                  <span class="w-3 h-3 rounded-full ${colorDot} shadow-sm"></span>
                  ${status}
              </span>
              <span class="${badgeClass} text-sm font-black px-3 py-1 rounded-md shadow-sm border border-white/20">
                  ${quantity}
              </span>
          </li>
        `;
      })
      .join("");
  } catch (error) {
    console.error("Error al cargar estadísticas:", error);

    // Fallback visual en caso de error
    const fallbackIds = [
      "categories-stat",
      "total-products-stat",
      "actives-products-stat",
      "orders-stat",
      "actives-cat-detail",
      "actives-prod-detail",
      "inactives-prod-detail",
    ];
    fallbackIds.forEach((id) => updateStat(id, "-"));

    const listEl = document.getElementById("orders-statuses-list");
    if (listEl) {
      listEl.innerHTML = `
        <li class="col-span-full py-8 text-center bg-red-50 text-red-600 rounded-lg border border-red-200 font-bold">
            <span class="icon-[heroicons--exclamation-triangle] w-8 h-8 mx-auto block mb-2 opacity-80"></span>
            Error de conexión con el servidor.
        </li>`;
    }
  }
}
