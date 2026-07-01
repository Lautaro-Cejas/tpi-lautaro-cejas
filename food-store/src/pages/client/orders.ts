import { renderStoreNavbar } from "../../components/StoreNavbar";
import type { Order, OrderDetail, Status } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";
import { getCurrentUser } from "../../utils/auth";

// --- ESTADO GLOBAL ---
let ordersList: Order[] = [];

// --- UTILIDADES ---

// Formatea la fecha al estándar local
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

// Devuelve configuración visual y textos según el estado del pedido
const getStatusConfig = (status: Status | string) => {
  const configs: Record<
    string,
    { color: string; icon: string; message: string }
  > = {
    PENDIENTE: {
      color: "bg-yellow-100 text-yellow-800",
      icon: "clock",
      message: "Tu pedido está pendiente de confirmación por el local.",
    },
    CONFIRMADO: {
      color: "bg-blue-100 text-blue-800",
      icon: "check-badge",
      message: "El local ha confirmado tu pedido y lo está preparando.",
    },
    TERMINADO: {
      color: "bg-green-100 text-green-800",
      icon: "check-circle",
      message: "¡Tu pedido ha sido entregado o retirado con éxito!",
    },
    CANCELADO: {
      color: "bg-red-100 text-red-800",
      icon: "x-circle",
      message: "Este pedido fue cancelado y no será procesado.",
    },
  };
  return (
    configs[status] || {
      color: "bg-gray-100 text-gray-800",
      icon: "information-circle",
      message: "Estado desconocido.",
    }
  );
};

// --- CONTROLADORES DEL MODAL ---

window.openOrderDetailModal = (id: number) => {
  const order = ordersList.find((p) => p.id === id);
  if (!order) return;

  const modal = document.getElementById("orderDetailModal");
  const content = document.getElementById("modal-order-content");
  if (!modal || !content) return;

  const { color, icon, message } = getStatusConfig(order.status);
  const formattedDate = formatDate(order.date);

  // Asumimos envío gratis para el desglose (como en el carrito)
  const subtotal = order.total || 0;

  content.innerHTML = `
    <div class="${color.replace("text-", "border-").replace("100", "200")} bg-opacity-50 border p-4 rounded-lg flex items-start gap-3 mb-6">
      <span class="icon-[heroicons--${icon}] w-6 h-6 mt-0.5 flex-shrink-0"></span>
      <div>
        <p class="font-bold text-sm uppercase tracking-wide">Estado: ${order.status}</p>
        <p class="text-sm mt-1 opacity-90">${message}</p>
      </div>
    </div>

    <div class="mb-6 grid grid-cols-2 gap-4 text-sm">
      <div class="bg-gray-50 p-3 rounded-lg border border-gray-100 col-span-2 sm:col-span-1">
        <p class="text-gray-500 uppercase text-xs font-bold mb-1">Información de Entrega</p>
        <p class="font-medium text-gray-900">${formattedDate}</p>
        <p class="text-gray-600 mt-1">Nº: #ORD-${order.id}</p>
      </div>
      <div class="bg-gray-50 p-3 rounded-lg border border-gray-100 col-span-2 sm:col-span-1">
        <p class="text-gray-500 uppercase text-xs font-bold mb-1">Pago</p>
        <p class="font-medium text-gray-900">${order.paymentMethod}</p>
      </div>
      
      <div class="bg-gray-50 p-3 rounded-lg border border-gray-100 col-span-2">
        <p class="text-gray-500 uppercase text-xs font-bold mb-1">Datos de Contacto y Envío</p>
        <p class="text-gray-800"><span class="font-bold">Dirección:</span> ${order.address || "No especificada"}</p>
        <p class="text-gray-800 mt-1"><span class="font-bold">Teléfono:</span> ${order.phone || "No especificado"}</p>
        ${order.notes ? `<p class="text-gray-800 mt-1"><span class="font-bold">Notas enviadas:</span> ${order.notes}</p>` : ""}
      </div>
    </div>

    <h4 class="font-bold text-gray-800 text-sm mb-2">Detalle de productos</h4>
    <div class="divide-y divide-gray-100 max-h-60 overflow-y-auto border border-gray-200 rounded-lg shadow-inner bg-gray-50 mb-6">
      ${
        order.details && order.details.length > 0
          ? order.details
              .map(
                (d: OrderDetail) => `
            <div class="p-3 flex justify-between items-center text-sm bg-white">
              <div>
                <p class="font-bold text-gray-800">${d.productName || "Producto"}</p>
                <p class="text-xs text-gray-500">${d.quantity} u. × $${d.unitPrice.toLocaleString("es-AR")}</p>
              </div>
              <span class="font-bold text-gray-900">$${d.subtotal.toLocaleString("es-AR")}</span>
            </div>
          `,
              )
              .join("")
          : '<p class="p-4 text-gray-500 text-center text-sm">No hay detalles cargados.</p>'
      }
    </div>

    <div class="border-t border-gray-200 pt-4 space-y-2">
      <div class="flex justify-between text-sm text-gray-600">
        <span>Subtotal</span>
        <span>$${subtotal.toLocaleString("es-AR")}</span>
      </div>
      <div class="flex justify-between items-center pt-2 mt-2 border-t border-gray-100">
        <span class="font-bold text-gray-900">Total Abonado</span>
        <span class="text-2xl font-black text-orange-600">$${(order.total || 0).toLocaleString("es-AR")}</span>
      </div>
    </div>
  `;

  modal.classList.remove("hidden");
};

window.closeOrderDetailModal = () => {
  document.getElementById("orderDetailModal")?.classList.add("hidden");
};

window.cancelClientOrder = async (id: number) => {
  const isConfirmed = await window.showConfirm(
    "Cancelar Pedido",
    "¿Estás seguro de que querés cancelar este pedido? Esta acción no se puede deshacer.",
  );

  if (!isConfirmed) return;

  try {
    await fetchAPI(`/api/orders/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status: "CANCELADO" }),
    });

    window.showAlert(
      "Pedido cancelado",
      "Tu pedido ha sido cancelado exitosamente.",
      false,
      false,
    );
    await initClientOrders();
  } catch (error: any) {
    window.showAlert(
      "Error",
      "Hubo un problema al cancelar tu pedido. Por favor, intentá nuevamente.",
      true,
      false,
    );
  }
};

// --- RENDERIZADO DE LA VISTA ---

export function renderClientOrders(): string {
  return `
    <div class="min-h-screen bg-gray-50 relative pb-12">
      ${renderStoreNavbar("orders")}

      <main class="max-w-4xl mx-auto px-4 py-8">
        <h1 class="text-3xl font-extrabold text-gray-900 mb-8 flex items-center">
           <span class="icon-[heroicons--clock] w-8 h-8 mr-3 text-orange-500"></span> Mis Pedidos
        </h1>
        
        <div id="orders-container" class="space-y-6">
            <div class="py-20 text-center text-gray-500 font-medium flex flex-col items-center">
               <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mb-4"></div>
               Buscando tu historial de compras...
            </div>
        </div>
      </main>

      <div id="orderDetailModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] flex flex-col overflow-hidden">
          <div class="flex justify-between items-center mb-4 border-b pb-4">
            <h2 class="text-xl font-bold text-gray-900">Resumen del Pedido</h2>
            <button onclick="window.closeOrderDetailModal()" class="text-gray-400 hover:text-gray-800 transition">
              <span class="icon-[heroicons--x-mark] w-6 h-6 block"></span>
            </button>
          </div>
          
          <div id="modal-order-content" class="overflow-y-auto flex-1 pr-2 custom-scrollbar"></div>
          
          <div class="mt-6 pt-4 border-t border-gray-100 flex justify-end">
            <button onclick="window.closeOrderDetailModal()" class="px-6 py-2.5 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 font-bold transition shadow-sm cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// --- INICIALIZACIÓN ---

export async function initClientOrders() {
  const container = document.getElementById("orders-container");
  if (!container) return;

  try {
    const user = getCurrentUser();
    if (!user) throw new Error("Usuario no autenticado");

    ordersList = await fetchAPI<Order[]>(`/api/orders/user/${user.id}`) || [];

    if (ordersList.length === 0) {
      container.innerHTML = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
            <div class="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <span class="icon-[heroicons--shopping-bag] w-10 h-10 text-orange-400 block"></span>
            </div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">Aún no tienes pedidos</h3>
            <p class="text-gray-500 mb-6">Parece que es el momento perfecto para hacer tu primera compra.</p>
            <button onclick="window.history.pushState({}, '', '/home'); window.dispatchEvent(new Event('popstate'));" class="bg-orange-600 hover:bg-orange-700 text-white font-bold py-2 px-6 rounded-md transition shadow-sm">Ir al catálogo</button>
        </div>`;
      return;
    }

    // Mapeo de tarjetas de pedido
    container.innerHTML = [...ordersList]
      .reverse() // Mostrar más recientes primero
      .map((order) => {
        const { color } = getStatusConfig(order.status);

        // Generar resumen de productos (primeros 3)
        const visibleProducts = order.details ? order.details.slice(0, 3) : [];
        const extraCount = order.details ? order.details.length - 3 : 0;

        const productsSummaryHtml = visibleProducts
          .map(
            (p) =>
              `<li class="text-sm text-gray-600 truncate"><span class="font-medium">${p.quantity}x</span> ${p.productName}</li>`,
          )
          .join("");

        const extraHtml =
          extraCount > 0
            ? `<li class="text-xs font-bold text-gray-400 mt-1">+ ${extraCount} producto(s) más</li>`
            : "";

        return `
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 transition hover:shadow-md flex flex-col md:flex-row gap-6">
              
              <div class="flex-1">
                  <div class="flex flex-wrap items-center gap-3 mb-3">
                      <h3 class="text-lg font-black text-gray-900">#ORD-${order.id}</h3>
                      <span class="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${color}">
                          ${order.status}
                      </span>
                  </div>
                  <p class="text-sm text-gray-500 mb-4 flex items-center">
                     <span class="icon-[heroicons--calendar] w-4 h-4 mr-1"></span> ${formatDate(order.date)}
                  </p>
                  
                  <div class="bg-gray-50 rounded-lg p-3 border border-gray-100">
                      <ul class="space-y-1">
                          ${productsSummaryHtml || '<li class="text-sm text-gray-500">Sin productos detallados</li>'}
                          ${extraHtml}
                      </ul>
                  </div>
              </div>
              
              <div class="md:w-48 flex flex-col justify-between items-end border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 text-right">
                  <div>
                      <p class="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Total</p>
                      <p class="text-2xl font-black text-orange-600 mb-4">$${(order.total || 0).toLocaleString("es-AR")}</p>
                  </div>
                  
                  <div class="w-full space-y-2">
                      <button onclick="window.openOrderDetailModal(${order.id})" class="w-full border-2 border-gray-200 hover:border-gray-300 text-gray-700 font-bold py-2 px-4 rounded-lg transition cursor-pointer text-sm">
                          Ver Detalle
                      </button>
                      ${
                        order.status === "PENDIENTE"
                          ? `<button onclick="window.cancelClientOrder(${order.id})" class="w-full text-red-600 hover:text-red-800 hover:bg-red-50 font-bold py-2 px-4 rounded-lg transition cursor-pointer text-sm">Cancelar</button>`
                          : ""
                      }
                  </div>
              </div>
          </div>
        `;
      })
      .join("");
  } catch (error) {
    console.error("Error cargando el historial:", error);
    container.innerHTML = `
      <div class="bg-red-50 text-red-600 p-6 rounded-lg text-center border border-red-200">
          Hubo un problema al cargar tu historial. Verificá la conexión con el servidor.
      </div>`;
  }
}
