import { renderStoreNavbar } from "../../components/StoreNavbar";
import {
  getCart,
  getCartTotal,
  updateQuantity,
  clearCart,
} from "../../utils/cart";
import { getCurrentUser } from "../../utils/auth";
import type {
  OrderCreateDto,
  OrderDetailCreateDto,
  PaymentMethod,
} from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- UTILIDADES ---

// Helper para re-renderizar la vista actual sin recargar la página
const reRenderCartView = () => {
  const app = document.querySelector<HTMLDivElement>("#app");
  if (app) app.innerHTML = renderCart();
};

// --- CONTROLADORES DE EVENTOS ---

window.handleUpdateQuantity = (id: number, quantity: number) => {
  // updateQuantity ya maneja la validación contra el stock máximo en localStorage
  updateQuantity(id, quantity);
  reRenderCartView();
};

window.handleClearCart = () => {
  clearCart();
  reRenderCartView();
};

// --- RENDERIZADO DE LA VISTA ---

export function renderCart(): string {
  const cartItems = getCart();
  const total = getCartTotal();

  // Renderizado del Estado Vacío (Empty State)
  if (cartItems.length === 0) {
    return `
      <div class="min-h-screen bg-gray-50 flex flex-col">
        ${renderStoreNavbar("cart")}
        <main class="flex-1 flex items-center justify-center p-4">
          <div class="bg-white p-12 text-center rounded-xl shadow-sm border border-gray-100 max-w-lg w-full">
            <div class="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <span class="icon-[heroicons--shopping-cart] w-12 h-12 text-gray-300"></span>
            </div>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">Tu carrito está vacío</h2>
            <p class="text-gray-500 mb-8">Parece que aún no has agregado nada. ¡Descubrí nuestros productos y llenalo de cosas ricas!</p>
            <button onclick="window.history.pushState({}, '', '/home'); window.dispatchEvent(new Event('popstate'));" 
                    class="bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-8 rounded-lg transition shadow-md cursor-pointer inline-flex items-center">
              <span class="icon-[heroicons--arrow-left] w-5 h-5 mr-2"></span> Volver a la tienda
            </button>
          </div>
        </main>
      </div>
    `;
  }

  // Renderizado de la lista de productos en el carrito
  const itemsHtml = cartItems
    .map(
      (item) => `
    <div class="flex items-center py-6 border-b border-gray-100 last:border-0">
      <div class="w-24 h-24 bg-gray-100 rounded-lg flex-shrink-0 flex items-center justify-center text-3xl overflow-hidden border border-gray-200">
          ${
            item.image && item.image !== "sin-imagen.jpg"
              ? `<img src="/api/images/productos/${item.image}" class="w-full h-full object-cover">`
              : '<span class="text-gray-400 text-sm">Sin img</span>'
          }
      </div>
      
      <div class="ml-6 flex-1">
        <h3 class="text-lg font-bold text-gray-900">${item.name}</h3>
        <p class="text-orange-600 font-bold mt-1">$${item.price.toLocaleString("es-AR")}</p>
      </div>
      
      <div class="flex items-center border border-gray-300 rounded-lg mx-6 bg-white shadow-sm">
        <button onclick="window.handleUpdateQuantity(${item.id}, ${item.quantity - 1})" class="px-4 py-2 text-gray-600 hover:bg-gray-100 hover:text-orange-600 cursor-pointer font-bold transition rounded-l-lg">-</button>
        <span class="w-10 text-center font-bold text-gray-900">${item.quantity}</span>
        <button 
            onclick="window.handleUpdateQuantity(${item.id}, ${item.quantity + 1})" 
            class="px-4 py-2 text-gray-600 hover:bg-gray-100 hover:text-orange-600 transition font-bold rounded-r-lg disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-600"
            ${item.quantity >= item.stock ? "disabled" : ""}
            title="${item.quantity >= item.stock ? "Límite de stock alcanzado" : ""}"
        >+</button>
      </div>
      
      <div class="text-right font-black text-gray-900 min-w-[100px] text-lg">
        $${(item.price * item.quantity).toLocaleString("es-AR")}
      </div>
      
      <button onclick="window.handleUpdateQuantity(${item.id}, 0)" title="Eliminar producto" class="ml-6 text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-full transition cursor-pointer">
        <span class="icon-[heroicons--trash] w-6 h-6 block"></span>
      </button>
    </div>
  `,
    )
    .join("");

  return `
    <div class="min-h-screen bg-gray-50 pb-12">
      ${renderStoreNavbar("cart")}

      <main class="max-w-6xl mx-auto px-4 py-8">
        <h1 class="text-3xl font-extrabold text-gray-900 mb-8 flex items-center">
          <span class="icon-[heroicons--shopping-bag] w-8 h-8 mr-3 text-orange-500"></span> Mi Carrito
        </h1>
        
        <div class="flex flex-col lg:flex-row gap-8">
          <!-- Columna Izquierda: Lista de Productos -->
          <div class="lg:w-2/3 bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            ${itemsHtml}
          </div>

          <!-- Columna Derecha: Resumen y Checkout -->
          <div class="lg:w-1/3">
            <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-8">
              <h2 class="text-xl font-bold text-gray-900 mb-6 border-b pb-4">Resumen del Pedido</h2>
              
              <div class="space-y-4 mb-6 text-gray-600">
                <div class="flex justify-between items-center">
                  <span>Subtotal</span>
                  <span class="font-medium text-gray-900">$${total.toLocaleString("es-AR")}</span>
                </div>
                
                <div class="border-t border-gray-200 pt-4 mt-4 flex justify-between items-center">
                  <span class="font-bold text-gray-900 text-lg">Total</span>
                  <span class="text-2xl font-black text-orange-600">$${total.toLocaleString("es-AR")}</span>
                </div>
              </div>

              <button onclick="document.getElementById('checkoutModal').classList.remove('hidden')" class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-lg transition shadow-md mb-3 cursor-pointer flex justify-center items-center">
                <span class="icon-[heroicons--check-circle] w-5 h-5 mr-2"></span> Proceder al Pago
              </button>
              
              <button onclick="window.handleClearCart()" class="w-full bg-white hover:bg-gray-50 text-red-600 border border-gray-200 font-medium py-3 px-4 rounded-lg transition cursor-pointer">
                Vaciar Carrito
              </button>
            </div>
          </div>
        </div>
      </main>

      <!-- Modal de Checkout -->
      <div id="checkoutModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
          <div class="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 class="text-xl font-bold text-gray-900">Completar Pedido</h2>
            <button type="button" onclick="document.getElementById('checkoutModal').classList.add('hidden')" class="text-gray-400 hover:text-gray-600 cursor-pointer">
              <span class="icon-[heroicons--x-mark] w-6 h-6 block"></span>
            </button>
          </div>
          
          <form class="p-6 space-y-5" onsubmit="window.handleCheckout(event)">
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Teléfono de contacto <span class="text-red-500">*</span></label>
              <input id="checkout-phone" placeholder="Ej: 3881234567" type="tel" maxlength="10" minlength="10" oninput="this.value = this.value.replace(/[^0-9]/g, '')" class="block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" required>
              <p class="text-xs text-gray-500 mt-1">Solo números, sin espacios ni guiones (10 dígitos).</p>
            </div>
            
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Dirección de envío <span class="text-red-500">*</span></label>
              <input id="checkout-address" type="text" class="block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" placeholder="Ej: Av. San Martín 123" required>
            </div>

            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Notas del cliente (Opcional)</label>
              <textarea id="checkout-notes" class="block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" placeholder="Ej: Tocar timbre 2 veces, sin cebolla, etc." rows="2"></textarea>
            </div>
            
            <div>
              <label class="block text-sm font-bold text-gray-700 mb-1">Forma de Pago <span class="text-red-500">*</span></label>
              <select id="payment-method" class="block w-full border border-gray-300 rounded-lg shadow-sm p-3 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition cursor-pointer">
                <option value="EFECTIVO">Efectivo al recibir</option>
                <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                <option value="TARJETA">Tarjeta de Crédito / Débito</option>
              </select>
            </div>
            
            <div class="flex justify-end space-x-3 pt-4 border-t border-gray-100 mt-6">
              <button type="button" onclick="document.getElementById('checkoutModal').classList.add('hidden')" class="px-5 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-100 cursor-pointer transition">Cancelar</button>
              <button type="submit" class="px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold cursor-pointer shadow-md transition">Confirmar Compra</button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}

// --- INICIALIZACIÓN Y LÓGICA DE NEGOCIO ---

export function initCart() {
  // Cerrar modal al hacer clic fuera del contenido
  const modal = document.getElementById("checkoutModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });
  }

  // Manejador del submit del Checkout
  window.handleCheckout = async (e: Event) => {
    e.preventDefault();

    const cartItems = getCart();
    if (cartItems.length === 0) return;

    // Verificación de sesión activa
    const user = getCurrentUser();
    if (!user) {
      window.showAlert(
        "Sesión requerida",
        "Debes iniciar sesión para finalizar tu compra.",
        true,
        false,
      );
      return;
    }

    // Construcción del DTO esperado por Spring Boot
    const paymentMethodSelected =
      (document.getElementById("payment-method") as HTMLSelectElement)?.value ||
      "EFECTIVO";
    const phone = (
      document.getElementById("checkout-phone") as HTMLInputElement
    ).value;
    const address = (
      document.getElementById("checkout-address") as HTMLInputElement
    ).value;
    const notes = (
      document.getElementById("checkout-notes") as HTMLTextAreaElement
    ).value;

    const orderCreateDto: OrderCreateDto = {
      userId: user.id,
      paymentMethod: paymentMethodSelected as PaymentMethod,
      status: "PENDIENTE",
      address: address,
      phone: phone,
      notes: notes,
      details: cartItems.map(
        (item): OrderDetailCreateDto => ({
          productId: item.id,
          quantity: item.quantity,
        }),
      ),
    };

    // Envío al Backend
    try {
      await fetchAPI("/api/orders", {
        method: "POST",
        body: JSON.stringify(orderCreateDto),
      });

      // Éxito: Limpiar carrito y redirigir
      clearCart();
      document.getElementById("checkoutModal")?.classList.add("hidden");

      window.showAlert(
        "¡Pedido Confirmado!",
        "Tu compra se procesó correctamente. Puedes ver el estado en tu historial.",
        false,
        true,
      );

      // Redirigimos al historial de pedidos del cliente
      window.history.pushState({}, "", "/client/orders");
      window.dispatchEvent(new Event("popstate"));
    } catch (error: any) {
      document.getElementById("checkoutModal")?.classList.add("hidden");

      // Interceptamos el error de validación de stock del backend (BusinessException)
      const message = error.message.toLowerCase().includes("stock")
        ? "Lo sentimos, uno de los productos en tu carrito ya no tiene stock suficiente. Por favor, revisa las cantidades."
        : error.message;

      window.showAlert("No se pudo completar la compra", message, true, false);
    }
  };
}
