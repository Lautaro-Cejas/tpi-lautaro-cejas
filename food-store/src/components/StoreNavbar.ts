import { getCurrentUser, logoutUser } from "../utils/auth";
import { getCart } from "../utils/cart";

export type StorePage = "home" | "product" | "cart" | "orders" | "profile";

// --- UTILIDADES ---
// Centralizamos la lógica de navegación SPA en una sola función global
window.navigateTo = (path: string, event?: Event) => {
  if (event) event.preventDefault();
  window.history.pushState({}, "", path);
  window.dispatchEvent(new Event("popstate"));
};

window.handleLogout = () => {
  logoutUser();
  window.navigateTo("/login");
};

export function renderStoreNavbar(activePage: StorePage): string {
  const currentUser = getCurrentUser();
  const displayName = currentUser
    ? `${currentUser.name} ${currentUser.lastName}`
    : "Invitado";

  // Calculamos cuántos ítems hay en total en el carrito
  const quantityInCart = getCart().reduce(
    (total, item) => total + item.quantity,
    0,
  );

  return `
    <nav class="bg-green-900 shadow-sm border-b border-gray-200 sticky top-0 z-40 text-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16 items-center">
          
          <div class="flex items-center">
            <span class="text-2xl font-bold text-orange-600 cursor-pointer transition hover:text-orange-700" 
                  onclick="window.navigateTo('/home')">
              🍕 Food Store
            </span>
          </div>

          <div class="flex items-center space-x-2 sm:space-x-4">
            
            <a href="#" onclick="window.navigateTo('/client/orders', event)" 
              class="text-sm transition flex items-center ${activePage === "orders" ? "text-orange-600 font-bold" : "font-medium hover:text-orange-600"}">
              <span class="icon-[heroicons--clipboard-document-list] w-5 h-5 mr-1"></span>
              <span class="hidden sm:inline">Pedidos</span>
            </a>

            <button onclick="window.navigateTo('/cart')" 
                    class="flex items-center text-sm transition px-3 py-2 rounded-md cursor-pointer ${activePage === "cart" ? "bg-orange-100 text-orange-700 font-bold" : "font-medium hover:bg-orange-50 hover:text-orange-600"}">
              
              <div class="relative flex items-center">
                <span class="icon-[heroicons--shopping-cart] w-5 h-5 sm:mr-1"></span>
                <span id="cart-badge" class="${quantityInCart > 0 ? "" : "hidden"} absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  ${quantityInCart}
                </span>
              </div>
              <span class="hidden sm:inline ml-1">Carrito</span>
            </button>

            <a href="#" onclick="window.navigateTo('/client/profile', event)" 
              class="text-sm transition flex items-center ${activePage === "profile" ? "text-orange-600 font-bold" : "font-medium hover:text-orange-600"}">
              <span class="icon-[heroicons--user-circle] w-5 h-5 mr-1"></span>
              <span class="hidden md:inline">Hola, ${displayName}</span>
            </a>

            <button onclick="window.handleLogout()" 
                    class="flex items-center text-sm font-medium hover:text-red-600 transition pl-2 border-l border-gray-200 cursor-pointer">
              <span class="icon-[heroicons--arrow-right-on-rectangle] w-5 h-5"></span>
              <span class="hidden sm:inline ml-1">Salir</span>
            </button>
        </div>
        
        </div>
      </div>
    </nav>
  `;
}
