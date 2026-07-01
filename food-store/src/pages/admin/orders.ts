import { renderAdminSidebar } from "../../components/AdminSidebar";
import type { Order, Status, OrderDetail } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- ESTADO GLOBAL ---
let allOrders: Order[] = [];
let currentFilter: Status | "TODOS" = "TODOS";

// --- UTILIDADES ---

// Formatea la fecha para mostrarla de forma legible
const formatDate = (dateString?: string) => {
  if (!dateString) return "Fecha desconocida";
  return new Date(dateString).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Devuelve las clases CSS según el estado del pedido
const getStatusBadge = (status: Status | string) => {
  const badges: Record<string, string> = {
    PENDIENTE: "bg-yellow-100 text-yellow-800",
    CONFIRMADO: "bg-blue-100 text-blue-800",
    TERMINADO: "bg-green-100 text-green-800",
    CANCELADO: "bg-red-100 text-red-800",
  };
  return badges[status] || "bg-gray-100 text-gray-800";
};

// Calcula la cantidad total de artículos en un pedido
const getTotalItems = (details: OrderDetail[]) => {
  if (!details) return 0;
  return details.reduce((sum, item) => sum + item.quantity, 0);
};

// --- CONTROLADORES DE EVENTOS ---

window.filterOrders = (event: Event) => {
  currentFilter = (event.target as HTMLSelectElement).value as Status | "TODOS";
  renderOrdersTable();
};

window.updateOrderStatus = async (id: number) => {
  const selectEl = document.getElementById(
    `modal-status-select-${id}`,
  ) as HTMLSelectElement;
  if (!selectEl) return;

  const newStatus = selectEl.value as Status;

  try {
    // // Usamos el endpoint PUT solicitado para actualizar solo el estado
    await fetchAPI(`/api/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: newStatus }),
    });

    // Actualizamos el estado localmente para no tener que recargar toda la lista
    const order = allOrders.find((p) => p.id === id);
    if (order) order.status = newStatus;

    renderOrdersTable();
    window.closeDetailModal();
    window.showAlert(
      "Éxito",
      "Estado del pedido actualizado correctamente.",
      false,
      false,
    );
  } catch (error: any) {
    window.showAlert("No se pudo guardar", error.message, true, false);
  }
};

window.openDetailModal = (id: number) => {
  const order = allOrders.find((p) => p.id === id);
  if (!order) return;

  const modal = document.getElementById("orderDetailModal");
  const content = document.getElementById("order-details-content");
  if (!modal || !content) return;

  const customer =
    order.userName && order.userLastName
      ? `${order.userName} ${order.userLastName}`
      : `Usuario #${order.userId}`;
  const isTerminal =
    order.status === "CANCELADO" || order.status === "TERMINADO";

  content.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
        <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Información del Cliente</h4>
        <p class="font-bold text-gray-900">${customer}</p>
        
        <p class="text-sm text-gray-600 mt-1"><span class="font-bold">Teléfono:</span> ${order.phone || "No registrado"}</p>
        <p class="text-sm text-gray-600 mt-1"><span class="font-bold">Dirección:</span> ${order.address || "No registrada"}</p>
        
        ${
          order.notes
            ? `
        <div class="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
          <p class="text-xs font-bold text-yellow-800 uppercase tracking-wider mb-1">Notas del pedido:</p>
          <p class="text-sm text-yellow-900 font-medium italic">"${order.notes}"</p>
        </div>`
            : ""
        }
      </div>
      
      <div class="bg-gray-50 p-4 rounded-lg border border-gray-100">
        <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Detalles del Pedido</h4>
        <p class="text-sm text-gray-900"><span class="font-medium">Fecha:</span> ${formatDate(order.date)}</p>
        <p class="text-sm text-gray-900 mt-1"><span class="font-medium">Método de pago:</span> ${order.paymentMethod || "N/A"}</p>
      </div>
    </div>
    
    <h4 class="font-bold text-gray-800 text-sm mb-3 border-b pb-2">Productos (${getTotalItems(order.details)} artículos)</h4>
    <div class="max-h-48 overflow-y-auto border border-gray-200 rounded-lg bg-white shadow-inner mb-6">
      <table class="min-w-full text-sm">
        <thead class="bg-gray-50 sticky top-0">
          <tr>
            <th class="px-4 py-2 text-left text-gray-600 font-medium">Producto</th>
            <th class="px-4 py-2 text-center text-gray-600 font-medium">Cant.</th>
            <th class="px-4 py-2 text-right text-gray-600 font-medium">Subtotal</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          ${
            order.details && order.details.length > 0
              ? order.details
                  .map(
                    (d: OrderDetail) => `
              <tr>
                <td class="px-4 py-3 text-gray-800 font-medium">${d.productName || `Prod #${d.productId}`}</td>
                <td class="px-4 py-3 text-center text-gray-600">${d.quantity}</td>
                <td class="px-4 py-3 text-right text-gray-900 font-bold">$${(d.subtotal || 0).toLocaleString("es-AR")}</td>
              </tr>
            `,
                  )
                  .join("")
              : '<tr><td colspan="3" class="text-center text-gray-500 py-4">Sin detalles</td></tr>'
          }
        </tbody>
      </table>
    </div>
    
    <div class="border-t border-gray-200 pt-4 space-y-2 mb-6">
      <div class="flex justify-between text-sm text-gray-600"><span>Subtotal</span><span>$${(order.total || 0).toLocaleString("es-AR")}</span></div>
      <div class="flex justify-between items-center pt-2 mt-2 border-t border-gray-100">
        <span class="font-bold text-gray-900">Total Abonado</span>
        <span class="text-2xl font-black text-orange-600">$${(order.total || 0).toLocaleString("es-AR")}</span>
      </div>
    </div>

    <div class="bg-orange-50 p-4 rounded-lg border border-orange-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="w-full sm:w-auto flex-1">
            <label class="block text-xs font-bold text-orange-800 uppercase tracking-wider mb-1">Cambiar Estado</label>
            <select id="modal-status-select-${order.id}" class="w-full border-gray-300 rounded-md shadow-sm focus:border-orange-500 focus:ring-orange-500 p-2 font-medium bg-white disabled:opacity-50" ${isTerminal ? "disabled" : ""}>
                <option value="PENDIENTE" ${order.status === "PENDIENTE" ? "selected" : ""}>Pendiente</option>
                <option value="CONFIRMADO" ${order.status === "CONFIRMADO" ? "selected" : ""}>Confirmado</option>
                <option value="TERMINADO" ${order.status === "TERMINADO" ? "selected" : ""}>Terminado</option>
                <option value="CANCELADO" ${order.status === "CANCELADO" ? "selected" : ""}>Cancelado</option>
            </select>
        </div>
        <button onclick="updateOrderStatus(${order.id})" class="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-md shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed mt-5" ${isTerminal ? "disabled" : ""}>
            Actualizar Estado
        </button>
    </div>
  `;

  modal.classList.remove("hidden");
};

window.closeDetailModal = () => {
  document.getElementById("orderDetailModal")?.classList.add("hidden");
};

// --- RENDERIZADO DE LA TABLA ---

function renderOrdersTable() {
  const tbody = document.getElementById("orders-tbody");
  if (!tbody) return;

  // Filtrado
  const filteredOrders =
    currentFilter === "TODOS"
      ? allOrders
      : allOrders.filter((o) => o.status === currentFilter);

  // Ordenamiento: Más recientes primero (usando la fecha)
  const sortedOrders = [...filteredOrders].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );

  if (sortedOrders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="px-6 py-8 text-center text-gray-500">No hay pedidos que coincidan con los filtros.</td></tr>`;
    return;
  }

  tbody.innerHTML = sortedOrders
    .map((order) => {
      const customer =
        order.userName && order.userLastName
          ? `${order.userName} ${order.userLastName}`
          : `Usuario #${order.userId}`;
      const badgeClass = getStatusBadge(order.status);
      const itemsCount = getTotalItems(order.details);

      return `
      <tr class="hover:bg-gray-50 transition-colors border-b border-gray-100">
        <td class="px-6 py-4 whitespace-nowrap text-sm font-black text-gray-900">#ORD-${order.id}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">${customer}</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${formatDate(order.date)}</td>
        <td class="px-6 py-4 whitespace-nowrap">
          <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${badgeClass} uppercase tracking-wider">
            ${order.status}
          </span>
        </td>
        <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 text-center">${itemsCount} unid.</td>
        <td class="px-6 py-4 whitespace-nowrap text-sm font-black text-orange-600">$${(order.total || 0).toLocaleString("es-AR")}</td>
        <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          <button onclick="openDetailModal(${order.id})" class="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md font-bold transition cursor-pointer">
            Ver Detalles
          </button>
        </td>
      </tr>
    `;
    })
    .join("");
}

// --- ESTRUCTURA PRINCIPAL DE LA VISTA ---

export function renderAdminOrders(): string {
  return `
    <div class="min-h-screen flex bg-gray-50 relative">
      ${renderAdminSidebar("orders")}

      <main class="flex-1 flex flex-col h-screen overflow-hidden">
        <header class="h-16 bg-white shadow-sm flex items-center justify-between px-8 flex-shrink-0 z-10 border-b border-gray-200">
          <h1 class="text-xl font-black text-gray-800 flex items-center">
             <span class="icon-[heroicons--clipboard-document-list] w-6 h-6 mr-2 text-gray-400"></span> Gestión de Pedidos
          </h1>  

          <div class="flex items-center gap-3">
             <label class="text-sm font-bold text-gray-600">Filtrar por estado:</label>
             <select onchange="filterOrders(event)" class="border-gray-300 rounded-md shadow-sm focus:border-orange-500 focus:ring-orange-500 p-1.5 text-sm font-medium bg-gray-50 cursor-pointer">
                <option value="TODOS">Todos los pedidos</option>
                <option value="PENDIENTE">Pendientes</option>
                <option value="CONFIRMADO">Confirmados</option>
                <option value="TERMINADO">Terminados</option>
                <option value="CANCELADO">Cancelados</option>
             </select>
          </div>
        </header>

        <div class="p-8 flex-1 overflow-y-auto">
          <div class="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Nº Pedido</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Cliente</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Fecha</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th class="px-6 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">Cant. Prod.</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                  <th class="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody id="orders-tbody" class="bg-white divide-y divide-gray-100">
                <tr><td colspan="7" class="px-6 py-8 text-center text-gray-500">Cargando historial de pedidos...</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <div id="orderDetailModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl p-6">
          <div class="flex justify-between items-center mb-4 border-b pb-4">
            <h2 class="text-xl font-bold text-gray-900">Gestión de Pedido</h2>
            <button onclick="closeDetailModal()" class="text-gray-400 hover:text-gray-800 transition cursor-pointer">
              <span class="icon-[heroicons--x-mark] w-6 h-6"></span>
            </button>
          </div>
          
          <div id="order-details-content"></div>
          
          <div class="mt-4 pt-4 flex justify-end border-t border-gray-100">
            <button onclick="closeDetailModal()" class="px-6 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-bold transition cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      </div>

    </div>
  `;
}

// --- INICIALIZACIÓN ---

export async function initAdminOrders() {
  try {
    allOrders = (await fetchAPI<Order[]>("/api/orders")) || [];
    renderOrdersTable();
  } catch (error) {
    const tbody = document.getElementById("orders-tbody");
    if (tbody)
      tbody.innerHTML = `<tr><td colspan="7" class="px-6 py-8 text-center text-red-500 font-bold">Error al conectar con el servidor</td></tr>`;
  }
}
