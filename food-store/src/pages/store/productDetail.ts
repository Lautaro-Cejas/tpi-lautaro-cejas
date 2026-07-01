import { renderStoreNavbar } from "../../components/StoreNavbar";
import { addToCart, getCart } from "../../utils/cart";
import type { Product } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

let currentProduct: Product | null = null;

// --- UTILIDADES ---

// Calcula el stock real cruzando la BD con lo que el usuario ya tiene reservado en el carrito
const getMaxAvailable = (product: Product): number => {
  const cart = getCart();
  const itemInCart = cart.find((i) => i.id === product.id);
  const qtyInCart = itemInCart ? itemInCart.quantity : 0;
  return product.stock - qtyInCart;
};

// --- CONTROLADORES DE EVENTOS ---

window.changeQuantity = (amount: number) => {
  if (!currentProduct) return;

  const input = document.getElementById("qty-input") as HTMLInputElement;
  if (!input) return;

  let currentVal = parseInt(input.value);
  let newVal = currentVal + amount;

  const maxAvailable = getMaxAvailable(currentProduct);

  // Validamos que no exceda el stock real ni baje de 1
  if (newVal >= 1 && newVal <= maxAvailable) {
    input.value = newVal.toString();
  } else if (newVal > maxAvailable) {
    // Generamos mensajes de alerta contextuales para guiar al usuario
    let messageAlert =
      "Has alcanzado el límite de unidades disponibles para este producto.";

    if (maxAvailable === 0 && currentProduct.stock > 0) {
      messageAlert =
        "Ya tienes todas las unidades disponibles de este producto reservadas en tu carrito.";
    }

    if (window.showAlert) {
      window.showAlert("Límite de Stock", messageAlert, true, false);
    }
  }
};

window.handleAddToCart = () => {
  if (!currentProduct) return;

  const input = document.getElementById("qty-input") as HTMLInputElement;
  const quantity = input ? parseInt(input.value) : 1;
  const maxAvailable = getMaxAvailable(currentProduct);

  // Validación de seguridad previa a la inserción
  if (quantity > maxAvailable || quantity < 1) {
    if (window.showAlert) {
      window.showAlert(
        "Sin stock suficiente",
        "Verificá la cantidad seleccionada. No hay stock suficiente para agregar a tu carrito.",
        true,
        false,
      );
    }
    return;
  }

  const productToCart = {
    id: currentProduct.id,
    name: currentProduct.name,
    price: currentProduct.price,
    image: currentProduct.image || "sin-imagen.jpg",
    stock: currentProduct.stock,
  };

  // Agregamos unidad por unidad validando cada inserción
  let success = true;
  for (let i = 0; i < quantity; i++) {
    if (!addToCart(productToCart)) {
      success = false;
      break;
    }
  }

  if (success) {
    window.history.pushState({}, "", "/cart");
    window.dispatchEvent(new Event("popstate"));
  }
};

// --- RENDERIZADO ---

export function renderProductDetail(): string {
  return `
    <div class="min-h-screen bg-gray-50">
      ${renderStoreNavbar("product")}
      <main class="max-w-5xl mx-auto px-4 py-8" id="detalle-container">
        <div class="py-32 flex flex-col items-center justify-center text-gray-400">
            <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-orange-600 mb-4"></div>
            <p>Cargando detalles del producto...</p>
        </div>
      </main>
    </div>
  `;
}

export async function initProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");

  const container = document.getElementById("detalle-container");
  if (!id || !container) return;

  try {
    currentProduct = await fetchAPI<Product>(`/api/products/${id}`);
    if (!currentProduct) throw new Error("Error al parsear el producto");

    const maxAvailable = getMaxAvailable(currentProduct);
    const isSoldOut =
      !currentProduct.available ||
      currentProduct.stock === 0 ||
      maxAvailable === 0;

    container.innerHTML = `
      <button onclick="window.history.pushState({}, '', '/home'); window.dispatchEvent(new Event('popstate'));" class="inline-flex items-center text-gray-500 mb-6 hover:text-orange-600 font-bold cursor-pointer transition">
        <span class="icon-[heroicons--arrow-left] w-4 h-4 mr-2"></span> Volver al catálogo
      </button>
      
      <div class="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col md:flex-row border border-gray-100">
        <div class="md:w-1/2 bg-gray-100 min-h-[400px] flex items-center justify-center text-gray-400 overflow-hidden relative">
          ${
            currentProduct.image && currentProduct.image !== "sin-imagen.jpg"
              ? `<img src="/api/images/productos/${currentProduct.image}" alt="${currentProduct.name}" class="w-full h-full object-cover">`
              : '<span class="text-xl font-medium">[Sin Imagen]</span>'
          }
          ${isSoldOut ? '<div class="absolute inset-0 bg-black/40 flex items-center justify-center"><span class="bg-red-600 text-white px-4 py-2 font-bold rounded-md uppercase tracking-widest shadow-lg">Agotado</span></div>' : ""}
        </div>
        
        <div class="md:w-1/2 p-8 md:p-10 flex flex-col justify-between">
          <div>
            <div class="text-xs font-black text-orange-500 tracking-wider uppercase mb-2 bg-orange-50 inline-block px-3 py-1 rounded-full border border-orange-100">${currentProduct.categoryName}</div>
            <h1 class="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">${currentProduct.name}</h1>
            <p class="text-gray-600 mb-8 leading-relaxed">${currentProduct.description || "Sin descripción disponible."}</p>
            <div class="text-4xl font-black text-gray-900 mb-8">$${currentProduct.price.toLocaleString("es-AR")}</div>
            
            <div class="mb-8 flex items-center bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div class="w-12 h-12 rounded-full flex items-center justify-center mr-4 ${!isSoldOut ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"}">
                 <span class="icon-[heroicons--information-circle] w-6 h-6"></span>
              </div>
              <div>
                 <p class="text-sm text-gray-500 font-medium">Estado del producto</p>
                 <p class="${!isSoldOut ? "text-green-700" : "text-red-700"} font-bold text-lg">
                   ${!isSoldOut ? `Disponible (${maxAvailable} en stock)` : "Agotado o límite alcanzado"}
                 </p>
              </div>
            </div>
          </div>

          <div class="flex items-center space-x-4 ${isSoldOut ? "opacity-50 pointer-events-none" : ""}">
            <div class="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden bg-white">
              <button onclick="window.changeQuantity(-1)" class="px-5 py-3 text-gray-600 hover:bg-gray-100 hover:text-orange-600 cursor-pointer transition font-bold text-xl">-</button>
              <input type="text" id="qty-input" value="${isSoldOut ? "0" : "1"}" class="w-14 text-center border-x-2 border-gray-200 py-3 font-bold text-gray-900 focus:outline-none bg-gray-50" readonly>
              <button onclick="window.changeQuantity(1)" class="px-5 py-3 text-gray-600 hover:bg-gray-100 hover:text-orange-600 cursor-pointer transition font-bold text-xl">+</button>
            </div>
            
            <button onclick="window.handleAddToCart()" class="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 px-6 rounded-lg transition shadow-md flex items-center justify-center cursor-pointer">
              <span class="icon-[heroicons--shopping-bag] w-6 h-6 mr-2"></span> Agregar al Carrito
            </button>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error("Error:", error);
    if (container) {
      container.innerHTML = `
        <div class="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
          <span class="icon-[heroicons--face-frown] w-16 h-16 text-gray-300 mx-auto mb-4 block"></span>
          <h2 class="text-2xl font-bold text-gray-900 mb-2">Producto no encontrado</h2>
          <p class="text-gray-500 mb-6">El producto que estás buscando no existe o fue eliminado.</p>
          <button onclick="window.history.pushState({}, '', '/home'); window.dispatchEvent(new Event('popstate'));" class="bg-orange-600 text-white px-6 py-2 rounded-md font-bold hover:bg-orange-700 transition">Volver al catálogo</button>
        </div>
      `;
    }
  }
}
