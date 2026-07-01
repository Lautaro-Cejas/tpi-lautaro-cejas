import { renderStoreNavbar } from "../../components/StoreNavbar";
import type { Product, Category } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";
import { addToCart, getCart } from "../../utils/cart";

// --- ESTADO GLOBAL DE LA VISTA ---
let allProducts: Product[] = [];
let categories: Category[] = [];

// Estado de los filtros combinados
let activeCategory = "Todas";
let searchQuery = "";
let orderCriteria = "defecto";

// --- UTILIDADES ---

// Muestra una notificación flotante (Toast)
const showToast = (mensaje: string) => {
  const toast = document.getElementById("toast-notification");
  const toastMsg = document.getElementById("toast-message");

  if (toast && toastMsg) {
    toastMsg.textContent = mensaje;
    toast.classList.remove("hidden", "translate-y-full", "opacity-0");
    toast.classList.add("translate-y-0", "opacity-100");

    setTimeout(() => {
      toast.classList.add("translate-y-full", "opacity-0");
      setTimeout(() => toast.classList.add("hidden"), 300);
    }, 3000);
  }
};

// Actualiza el icono del carrito en el Navbar con la cantidad actual
const updateCartBadge = () => {
  const badge = document.getElementById("cart-badge");
  if (badge) {
    const quantityInCart = getCart().reduce(
      (total, item) => total + item.quantity,
      0,
    );
    badge.textContent = quantityInCart.toString();

    if (quantityInCart > 0) badge.classList.remove("hidden");
    else badge.classList.add("hidden");
  }
};

// --- EVENTOS DE INTERACCIÓN GLOBALES ---

window.addToCartHome = (id: number) => {
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;

  const ableToAdd = addToCart({
    id: product.id,
    name: product.name,
    price: product.price,
    image: product.image,
    stock: product.stock,
  });

  if (ableToAdd) {
    updateCartBadge();
    showToast(`${product.name} agregado al carrito`);
  }
};

window.filterByCategory = (categoryName: string) => {
  activeCategory = categoryName;
  renderCategories();
  renderProducts();
};

window.searchProducts = (event: Event) => {
  searchQuery = (event.target as HTMLInputElement).value.toLowerCase();
  renderProducts();
};

window.orderProducts = (event: Event) => {
  orderCriteria = (event.target as HTMLSelectElement).value;
  renderProducts();
};

// --- RENDERIZADO DE COMPONENTES ---

function renderCategories() {
  const aside = document.getElementById("categories-list");
  if (!aside) return;

  const options = [{ name: "Todas" }, ...categories];

  aside.innerHTML = options
    .map(
      (cat) => `
    <li onclick="window.filterByCategory('${cat.name}')" 
        class="cursor-pointer transition-colors px-3 py-2 rounded-md ${activeCategory === cat.name ? "bg-orange-100 text-orange-700 font-bold" : "hover:bg-gray-100 hover:text-orange-600"}">
      ${cat.name}
    </li>
  `,
    )
    .join("");
}

function renderProducts() {
  const grid = document.getElementById("productos-grid");
  const counter = document.getElementById("product-counter");
  if (!grid) return;

  // 1. Filtrado en cascada (Categoría -> Búsqueda)
  let filteredProducts = allProducts.filter((p) => {
    const matchCategory =
      activeCategory === "Todas" || p.categoryName === activeCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery) ||
      (p.description && p.description.toLowerCase().includes(searchQuery));
    return matchCategory && matchSearch;
  });

  // 2. Ordenamiento
  filteredProducts.sort((a, b) => {
    if (orderCriteria === "asc-price") return a.price - b.price;
    if (orderCriteria === "desc-price") return b.price - a.price;
    if (orderCriteria === "asc-name") return a.name.localeCompare(b.name);
    return 0; // defecto
  });

  // 3. Actualizar contador de productos
  if (counter)
    counter.textContent = `Mostrando ${filteredProducts.length} producto(s)`;

  // 4. Renderizar estado vacío o grilla de productos
  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-16 text-center bg-white rounded-lg shadow-sm border border-gray-100">
        <span class="icon-[heroicons--magnifying-glass] w-12 h-12 text-gray-300 mx-auto mb-3 block"></span>
        <h3 class="text-lg font-medium text-gray-900">No se encontraron productos</h3>
        <p class="text-gray-500">Probá ajustando los filtros o la búsqueda.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filteredProducts
    .map((product) => {
      const isSoldOut = !product.available || product.stock <= 0;

      return `
    <div 
      onclick="window.history.pushState({}, '', '/product?id=${product.id}'); window.dispatchEvent(new Event('popstate'));"
      class="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 flex flex-col cursor-pointer hover:shadow-md transition-all group"
    >
      <div class="h-48 bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden relative">
        ${
          product.image && product.image !== "sin-imagen.jpg"
            ? `<img src="/api/images/productos/${product.image}" alt="${product.name}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">`
            : "<span>[Sin Imagen]</span>"
        }
        ${isSoldOut ? '<div class="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm"><span class="bg-red-600 text-white px-3 py-1 font-bold rounded text-sm uppercase tracking-wide">Agotado</span></div>' : ""}
      </div>
      
      <div class="p-4 flex flex-col flex-1">
        <h3 class="text-lg font-bold text-gray-900 line-clamp-1">${product.name}</h3>
        <p class="text-sm text-gray-500 mt-1 flex-1 line-clamp-2">${product.description || ""}</p>
        
        <div class="mt-4 flex items-center justify-between pt-4 border-t border-gray-50">
          <span class="text-xl font-black text-orange-600">$${product.price.toLocaleString("es-AR")}</span>
          <button 
            onclick="event.stopPropagation(); window.addToCartHome(${product.id})"
            class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 text-sm rounded flex items-center gap-2 transition-colors ${isSoldOut ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}"
            ${isSoldOut ? "disabled" : ""}>
            ${isSoldOut ? "Sin Stock" : '<span class="icon-[heroicons--shopping-cart] w-4 h-4"></span> Agregar'}
          </button>
        </div>
      </div>
    </div>
  `;
    })
    .join("");
}

export function renderHome(): string {
  return `
    <div class="min-h-screen bg-gray-50 relative overflow-hidden">
      ${renderStoreNavbar("home")}
      
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        
        <button onclick="document.getElementById('sidebar-container').classList.toggle('hidden')" class="md:hidden w-full bg-white border border-gray-200 text-gray-700 font-bold py-2 px-4 rounded shadow-sm flex justify-between items-center cursor-pointer">
          Filtros y Categorías <span class="icon-[heroicons--chevron-down] w-5 h-5"></span>
        </button>

        <aside id="sidebar-container" class="hidden md:block w-full md:w-64 flex-shrink-0">
          <div class="bg-white p-5 rounded-lg shadow-sm border border-gray-100 md:sticky top-4">
            <h2 class="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <span class="icon-[heroicons--tag] w-5 h-5 text-orange-500"></span> Categorías
            </h2>
            <ul id="categories-list" class="space-y-1 text-gray-600">
              <li class="animate-pulse bg-gray-200 h-6 rounded w-3/4 mb-2"></li>
              <li class="animate-pulse bg-gray-200 h-6 rounded w-1/2"></li>
            </ul>
          </div>
        </aside>

        <section class="flex-1">
          <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center">
            
            <div class="relative w-full sm:w-96">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span class="icon-[heroicons--magnifying-glass] text-gray-400 w-5 h-5"></span>
              </div>
              <input type="text" id="search-input" placeholder="Buscar productos..."
                oninput="window.searchProducts(event)"
                class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 sm:text-sm transition-all">
            </div>
            
            <div class="w-full sm:w-auto flex items-center gap-3">
              <p id="product-counter" class="text-sm text-gray-500 hidden sm:block"></p>
              <select id="sort-select" onchange="window.orderProducts(event)"
                class="block w-full sm:w-48 pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 sm:text-sm rounded-md shadow-sm border bg-gray-50 cursor-pointer">
                <option value="defecto">Relevancia</option>
                <option value="asc-price">Menor precio</option>
                <option value="desc-price">Mayor precio</option>
                <option value="asc-name">Nombre (A-Z)</option>
              </select>
            </div>
          </div>

          <div id="productos-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div class="col-span-full flex justify-center py-10">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
          </div>
        </section>
      </main>

      <div id="toast-notification" class="hidden fixed bottom-6 right-6 bg-gray-900 text-white px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 transform translate-y-full opacity-0 transition-all duration-300 z-50">
        <span class="text-green-400 font-bold text-xl">✓</span>
        <div>
          <p class="font-bold text-sm">¡Éxito!</p>
          <p id="toast-message" class="text-sm text-gray-300"></p>
        </div>
      </div>
    </div>
  `;
}

export async function initHome() {
  try {
    allProducts = await fetchAPI<Product[]>("/api/products") || [];
    categories = await fetchAPI<Category[]>("/api/categories") || [];

    renderCategories();
    renderProducts();
  } catch (error) {
    console.error(error);
    const grid = document.getElementById("productos-grid");
    if (grid) {
      grid.innerHTML = `
        <div class="col-span-full bg-red-50 p-8 rounded-lg border border-red-200 text-center">
            <span class="icon-[heroicons--exclamation-circle] w-12 h-12 text-red-400 mx-auto mb-3 block"></span>
            <p class="text-red-700 font-bold text-lg">Error de conexión</p>
            <p class="text-red-600 mt-1">Hubo un problema al cargar el catálogo desde el servidor.</p>
        </div>`;
    }
  }
}
