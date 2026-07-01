import { logoutUser } from "../utils/auth";

export type AdminPage =
  | "dashboard"
  | "categories"
  | "products"
  | "orders"
  | "users";

window.handleAdminLogout = () => {
  logoutUser();
  window.navigateTo("/login"); // Usamos el helper global definido previamente
};

// --- ESTRUCTURAS DE DATOS ---
// Configuramos los enlaces en un array para no repetir el bloque HTML <a> 5 veces.
const ADMIN_LINKS: {
  id: AdminPage;
  path: string;
  icon: string;
  label: string;
}[] = [
  { id: "dashboard", path: "/admin", icon: "chart-pie", label: "Dashboard" },
  {
    id: "categories",
    path: "/admin/categories",
    icon: "folder",
    label: "Categorías",
  },
  {
    id: "products",
    path: "/admin/products",
    icon: "archive-box",
    label: "Productos",
  },
  {
    id: "orders",
    path: "/admin/orders",
    icon: "clipboard-document-list",
    label: "Pedidos",
  },
  { id: "users", path: "/admin/users", icon: "users", label: "Usuarios" },
];

export function renderAdminSidebar(activePage: AdminPage): string {
  // Mapeamos la configuración de enlaces para generar dinámicamente el HTML
  const navItemsHtml = ADMIN_LINKS.map(
    (link) => `
    <a href="#" 
       onclick="window.navigateTo('${link.path}', event)" 
       class="block px-4 py-2 rounded-md transition flex items-center ${activePage === link.id ? "bg-orange-600" : "hover:bg-slate-700"}">
      <span class="icon-[heroicons--${link.icon}] w-5 h-5 mr-2"></span> ${link.label}
    </a>
  `,
  ).join("");

  return `
    <aside class="w-64 bg-slate-800 text-white flex flex-col min-h-screen">
      <div class="h-16 flex items-center justify-center border-b border-slate-700">
        <span class="text-xl font-bold text-orange-500">🍕 Panel Administración</span>
      </div>
      
      <nav class="flex-1 px-4 py-6 space-y-2">
        ${navItemsHtml}
      </nav>

      <div class="p-4 border-t border-slate-700">
        <button onclick="window.handleAdminLogout()" class="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-md transition flex items-center justify-center cursor-pointer">
          <span class="icon-[heroicons--arrow-right-on-rectangle] w-5 h-5 mr-2"></span>Cerrar Sesión
        </button>
      </div>
    </aside>
  `;
}
