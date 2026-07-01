import { renderAdminSidebar } from "../../components/AdminSidebar";
import { validateImageFile } from "../../utils/imageValidator";
import type { Category, Product, ProductCreateDto } from "../../types/api";
import { fetchAPI } from "../../utils/apiClient";

// --- ESTADO GLOBAL ---
let products: Product[] = [];
let categories: Category[] = [];
let editingId: number | null = null;

// --- UTILIDADES ---

// Maneja la previsualización de la imagen en el modal
const updateImagePreview = (src: string | null, text: string) => {
  const container = document.getElementById("prod-preview-container");
  const img = document.getElementById("prod-preview-img") as HTMLImageElement;
  const label = document.getElementById("prod-preview-text");

  if (src && container && img && label) {
    img.src = src;
    label.textContent = text;
    container.classList.remove("hidden");
  } else if (container) {
    container.classList.add("hidden");
  }
};

// Reinicia y cierra el modal
const resetAndCloseModal = () => {
  document.getElementById("productModal")?.classList.add("hidden");
  editingId = null;
};

// --- RENDERIZADO DE LA VISTA ---

function renderProductsTable() {
  const tbody = document.getElementById("products-tbody");
  if (!tbody) return;

  if (products.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500 font-medium">No hay productos registrados en el sistema.</td></tr>`;
    return;
  }

  tbody.innerHTML = products
    .map((prod) => {
      const isLowStock = prod.stock <= 5;
      const stockBadge = isLowStock
        ? `<span class="bg-red-100 text-red-800 text-xs font-bold px-2 py-1 rounded-full">${prod.stock} (Bajo)</span>`
        : `<span class="text-gray-900 font-medium">${prod.stock}</span>`;

      return `
    <tr class="hover:bg-gray-50 transition-colors border-b border-gray-100">
      <td class="px-6 py-4 whitespace-nowrap">
        <div class="flex items-center">
          <div class="h-12 w-12 bg-gray-100 rounded-lg flex-shrink-0 text-xs flex items-center justify-center overflow-hidden border border-gray-200">
            ${
              prod.image && prod.image !== "sin-imagen.jpg"
                ? `<img src="/api/images/productos/${prod.image}" class="w-full h-full object-cover">`
                : '<span class="text-[10px] text-gray-400 font-bold uppercase">Sin Img</span>'
            }
          </div>
          <div class="ml-4">
            <div class="text-sm font-bold text-gray-900">${prod.name}</div>
            <div class="text-xs text-gray-500 truncate max-w-[200px]">${prod.description || ""}</div>
          </div>
        </div>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">${prod.categoryName || "Sin categoría"}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm font-black text-orange-600">$${prod.price.toLocaleString("es-AR")}</td>
      <td class="px-6 py-4 whitespace-nowrap text-sm">${stockBadge}</td>
      <td class="px-6 py-4 whitespace-nowrap">
        <span class="px-3 py-1 inline-flex text-xs leading-5 font-bold uppercase tracking-wider rounded-full shadow-sm ${prod.available ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"}">
          ${prod.available ? "Activo" : "Inactivo"}
        </span>
      </td>
      <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <button onclick="openProductModal(${prod.id})" class="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-md transition cursor-pointer mr-2" title="Editar">
          <span class="icon-[heroicons--pencil-square] w-5 h-5 align-middle block"></span>
        </button>
        <button onclick="deleteProduct(${prod.id})" class="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 p-2 rounded-md transition cursor-pointer" title="Eliminar">
          <span class="icon-[heroicons--trash] w-5 h-5 align-middle block"></span>
        </button>
      </td>
    </tr>
  `;
    })
    .join("");
}

function populateCategoriesSelect() {
  const select = document.getElementById("prod-category") as HTMLSelectElement;
  if (!select) return;
  select.innerHTML = categories
    .map((cat) => `<option value="${cat.id}">${cat.name}</option>`)
    .join("");
}

// --- CONTROLADORES DEL MODAL ---

window.openProductModal = (id: number | null = null) => {
  editingId = id;
  const modal = document.getElementById("productModal");

  // Elementos del DOM
  const title = document.getElementById("prod-title-modal");
  const inputs = {
    name: document.getElementById("prod-name") as HTMLInputElement,
    desc: document.getElementById("prod-description") as HTMLTextAreaElement,
    price: document.getElementById("prod-price") as HTMLInputElement,
    stock: document.getElementById("prod-stock") as HTMLInputElement,
    category: document.getElementById("prod-category") as HTMLSelectElement,
    available: document.getElementById("prod-available") as HTMLInputElement,
    imageFile: document.getElementById("prod-image") as HTMLInputElement,
  };

  // Reseteamos el input file siempre que abrimos el modal
  inputs.imageFile.value = "";

  if (id) {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;

    if (title) title.textContent = "Editar Producto";
    inputs.name.value = prod.name;
    inputs.desc.value = prod.description || "";
    inputs.price.value = prod.price.toString();
    inputs.stock.value = prod.stock.toString();
    inputs.available.checked = prod.available;

    const catMatch = categories.find((c) => c.name === prod.categoryName);
    if (catMatch) inputs.category.value = catMatch.id.toString();

    const hasImage = prod.image && prod.image !== "sin-imagen.jpg";
    updateImagePreview(
      hasImage ? `/api/images/productos/${prod.image}` : null,
      "Imagen actual",
    );
  } else {
    if (title) title.textContent = "Nuevo Producto";
    inputs.name.value = "";
    inputs.desc.value = "";
    inputs.price.value = "";
    inputs.stock.value = "0"; // Valor por defecto seguro
    inputs.available.checked = true;
    updateImagePreview(null, "");
  }

  modal?.classList.remove("hidden");
};

window.closeProductModal = resetAndCloseModal;

// --- EVENTO DE PREVISUALIZACIÓN DE IMAGEN LOCAL ---

const setupImagePreviewListener = () => {
  const fileInput = document.getElementById("prod-image") as HTMLInputElement;

  fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) {
      // Si el usuario cancela la selección, volvemos a la imagen original (si edita) o a nada
      const prod = editingId ? products.find((p) => p.id === editingId) : null;
      if (prod && prod.image && prod.image !== "sin-imagen.jpg") {
        updateImagePreview(
          `/api/images/productos/${prod.image}`,
          "Imagen actual",
        );
      } else {
        updateImagePreview(null, "");
      }
      return;
    }

    const validation = validateImageFile(file);
    if (!validation.isValid) {
      window.showAlert(
        "Archivo inválido",
        validation.errorMsg || "Seleccioná una imagen válida.",
        true,
        false,
      );
      fileInput.value = "";
      return;
    }

    // Leemos el archivo local para mostrar el preview antes de subirlo
    const reader = new FileReader();
    reader.onload = (e) =>
      updateImagePreview(e.target?.result as string, "Nueva imagen a subir");
    reader.readAsDataURL(file);
  });
};

// --- OPERACIONES CRUD ---

window.saveProduct = async (event: Event) => {
  event.preventDefault();

  const fileInput = document.getElementById("prod-image") as HTMLInputElement;
  const file = fileInput.files?.[0];

  // Recuperamos la imagen actual si estamos editando
  let currentImage = "sin-imagen.jpg";
  if (editingId) {
    const prodEdited = products.find((p) => p.id === editingId);
    if (prodEdited) currentImage = prodEdited.image;
  }

  // Armamos el DTO de creación/edición
  const productData: ProductCreateDto = {
    name: (
      document.getElementById("prod-name") as HTMLInputElement
    ).value.trim(),
    description: (
      document.getElementById("prod-description") as HTMLTextAreaElement
    ).value.trim(),
    price: parseFloat(
      (document.getElementById("prod-price") as HTMLInputElement).value.replace(
        ",",
        ".",
      ),
    ),
    stock: parseInt(
      (document.getElementById("prod-stock") as HTMLInputElement).value,
      10,
    ),
    categoryId: parseInt(
      (document.getElementById("prod-category") as HTMLSelectElement).value,
      10,
    ),
    available: (document.getElementById("prod-available") as HTMLInputElement)
      .checked,
    image: currentImage,
  };

  // FormData nos permite enviar archivos y texto en la misma petición (Multipart)
  const formData = new FormData();
  formData.append(
    "product",
    new Blob([JSON.stringify(productData)], { type: "application/json" }),
  );
  if (file) formData.append("image", file);

  const url = editingId ? `/api/products/${editingId}` : "/api/products";
  const method = editingId ? "PUT" : "POST";

  try {
    await fetchAPI(url, {
      method,
      body: formData
    })

    await initAdminProducts();
    window.showAlert(
      "Éxito",
      `Producto ${editingId ? "actualizado" : "creado"} correctamente.`,
      false,
      false,
    );
    resetAndCloseModal();
  } catch (error: any) {
    window.showAlert("No se pudo guardar", error.message, true, false);
  }
};

window.deleteProduct = async (id: number) => {
  const isConfirmed = await window.showConfirm(
    "Eliminar Producto",
    "¿Estás seguro de que deseas eliminar este producto? Esto podría afectar a los historiales de pedidos de los clientes.",
  );

  if (!isConfirmed) return;

  try {
    await fetchAPI(`/api/products/${id}`, {
      method: "DELETE"
    })

    await initAdminProducts();
    window.showAlert(
      "Éxito",
      "Producto eliminado correctamente.",
      false,
      false,
    );
  } catch (error: any) {
    window.showAlert("No se pudo eliminar", error.message, true, false);
  }
};

// --- ESTRUCTURA PRINCIPAL DE LA VISTA ---

export function renderAdminProducts(): string {
  return `
    <div class="min-h-screen flex bg-gray-50 relative">
      ${renderAdminSidebar("products")}

      <main class="flex-1 flex flex-col h-screen overflow-hidden">
        <header class="h-16 bg-white shadow-sm flex items-center justify-between px-8 flex-shrink-0 z-10 border-b border-gray-200">
          <h1 class="text-xl font-black text-gray-800 flex items-center">
             <span class="icon-[heroicons--archive-box] w-6 h-6 mr-2 text-gray-400"></span> Gestión de Productos
          </h1>
          <button onclick="openProductModal()" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold transition shadow-sm cursor-pointer flex items-center">
            <span class="icon-[heroicons--plus-circle] w-5 h-5 mr-1"></span> Nuevo Producto
          </button>
        </header>

        <div class="p-8 flex-1 overflow-y-auto">
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Detalle del Producto</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Categoría</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Precio</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Stock</th>
                  <th class="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Estado</th>
                  <th class="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody id="products-tbody" class="bg-white divide-y divide-gray-100">
                 <tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">
                   <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-2"></div>
                   Cargando inventario...
                 </td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <div id="productModal" class="hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
          
          <div class="bg-gray-50 px-6 py-4 border-b border-gray-200 flex justify-between items-center flex-shrink-0">
            <h2 id="prod-title-modal" class="text-xl font-bold text-gray-900">Nuevo Producto</h2>
            <button type="button" onclick="closeProductModal()" class="text-gray-400 hover:text-gray-600 cursor-pointer transition">
              <span class="icon-[heroicons--x-mark] w-6 h-6 block"></span>
            </button>
          </div>
          
          <form onsubmit="saveProduct(event)" class="p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar">
            <div class="grid grid-cols-2 gap-5">
              <div class="col-span-2 md:col-span-1">
                <label class="block text-sm font-bold text-gray-700 mb-1">Nombre <span class="text-red-500">*</span></label>
                <input type="text" id="prod-name" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" required>
              </div>
              <div class="col-span-2 md:col-span-1">
                <label class="block text-sm font-bold text-gray-700 mb-1">Categoría <span class="text-red-500">*</span></label>
                <select id="prod-category" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition cursor-pointer" required></select>
              </div>
              
              <div class="col-span-2">
                <label class="block text-sm font-bold text-gray-700 mb-1">Descripción</label>
                <textarea id="prod-description" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition" rows="3"></textarea>
              </div>

              <div class="col-span-2 md:col-span-1">
                <label class="block text-sm font-bold text-gray-700 mb-1">Precio Unitario ($) <span class="text-red-500">*</span></label>
                <input type="number" min="0" step="0.01" id="prod-price" onkeydown="if(['e', 'E', '+', '-'].includes(event.key)) event.preventDefault();" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition font-mono" required>
              </div>

              <div class="col-span-2 md:col-span-1">
                <label class="block text-sm font-bold text-gray-700 mb-1">Stock Inicial <span class="text-red-500">*</span></label>
                <input type="number" min="0" step="1" id="prod-stock" onkeydown="if(['e', 'E', '+', '-', '.', ','].includes(event.key)) event.preventDefault();" class="w-full border border-gray-300 rounded-lg shadow-sm p-2.5 focus:border-orange-500 focus:ring-orange-500 bg-gray-50 focus:bg-white transition font-mono" required>
              </div>

              <div class="col-span-2 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <label class="block text-sm font-bold text-gray-700 mb-2">Fotografía del Producto</label>
                <input type="file" id="prod-image" accept="image/jpeg,image/png,image/webp" class="block w-full text-sm text-gray-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-bold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200 cursor-pointer transition">
                
                <div id="prod-preview-container" class="hidden mt-4 flex items-center gap-4 bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                  <div class="w-16 h-16 bg-gray-100 rounded-md border flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img id="prod-preview-img" src="" alt="Preview" class="w-full h-full object-cover">
                  </div>
                  <div>
                    <p id="prod-preview-text" class="text-sm font-bold text-gray-800">Imagen actual</p>
                    <p class="text-xs text-gray-500 mt-0.5">Se mostrará en el catálogo.</p>
                  </div>
                </div>
              </div>

              <div class="col-span-2 flex items-center bg-green-50 p-4 rounded-lg border border-green-100 mt-2">
                <input type="checkbox" id="prod-available" class="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded cursor-pointer" checked>
                <label for="prod-available" class="ml-3 block text-sm font-bold text-green-900 cursor-pointer">
                  Producto activo y visible en el catálogo
                </label>
              </div>
            </div>
            
            <div class="flex justify-end space-x-3 pt-6 border-t border-gray-200 mt-6">
              <button type="button" onclick="closeProductModal()" class="px-6 py-2.5 rounded-lg text-gray-700 font-bold hover:bg-gray-100 cursor-pointer transition">Cancelar</button>
              <button type="submit" class="px-6 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 cursor-pointer font-bold shadow-md transition">Guardar Producto</button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}

// --- INICIALIZACIÓN ---

export async function initAdminProducts() {
  try {
    const [prodRes, catRes] = await Promise.all([
      fetchAPI<Product[]>("/api/products"),
      fetchAPI<Category[]>("/api/categories"),
    ])

    products = prodRes || [];
    categories = catRes || [];

    populateCategoriesSelect();
    renderProductsTable();
    setupImagePreviewListener();
  } catch (error) {
    const tbody = document.getElementById("products-tbody");
    if (tbody)
      tbody.innerHTML = `<tr><td colspan="6" class="px-6 py-8 text-center text-red-500 font-bold">Error de red. No se pudieron cargar los datos.</td></tr>`;
  }
}
