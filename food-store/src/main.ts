import './style.css';

import { renderLogin } from './pages/auth/login';
import { renderRegister } from './pages/auth/register';
import { renderHome, initHome } from './pages/store/home';
import { renderProductDetail, initProductDetail } from './pages/store/productDetail';
import { renderCart, initCart } from './pages/store/cart';
import { renderClientOrders, initClientOrders } from './pages/client/orders';
import { renderAdminHome, initAdminHome } from './pages/admin/adminHome';
import { renderAdminCategories, initAdminCategories } from './pages/admin/categories';
import { renderAdminProducts, initAdminProducts } from './pages/admin/products';
import { renderAdminOrders, initAdminOrders } from './pages/admin/orders';
import { renderClientProfile } from './pages/client/profile';
import { renderAdminUsers, initAdminUsers } from './pages/admin/users';

import { initGlobalAlerts } from './utils/alerts';

import { isAuthenticated, isAdmin } from './utils/auth'; 

initGlobalAlerts();

const app = document.querySelector<HTMLDivElement>('#app')!

function render() {
  const path = window.location.pathname;

  // ==========================================
  //     MIDDLEWARES / GUARDIANES DE RUTA
  // ==========================================

  const guestRoutes = ['/', '/login', '/register'];
  if (isAuthenticated() && guestRoutes.includes(path)) {
    if (isAdmin()) {
      window.history.replaceState({}, '', '/admin');
    } else {
      window.history.replaceState({}, '', '/home');
    }
    render();
    return;
  }

  const protectedRoutes = ['/home', '/product', '/cart', '/client/orders', '/client/profile'];
  if (!isAuthenticated() && (protectedRoutes.includes(path) || path.startsWith('/admin'))) {
    window.history.replaceState({}, '', '/login');
    render();
    return;
  }

  if (isAuthenticated()) {
    const isAdminRoute = path.startsWith('/admin');

    if (isAdmin() && !isAdminRoute) {
      window.history.replaceState({}, '', '/admin');
      render();
      return;
    }

    if (!isAdmin() && isAdminRoute) {
      window.history.replaceState({}, '', '/home');
      render();
      return;
    }
  }

  // ==========================================
  //          ENRUTADOR PRINCIPAL
  // ==========================================
  switch (path) {
    // ---- RUTAS PÚBLICAS Y CLIENTE ----
    case '/':
    case '/login':
      app.innerHTML = renderLogin();
      break;
    case '/register':
      app.innerHTML = renderRegister();
      break;
    case '/home':
      app.innerHTML = renderHome();
      initHome();
      break;
    case '/product':
      app.innerHTML = renderProductDetail();
      initProductDetail();
      break;
    case '/cart':
      app.innerHTML = renderCart();
      initCart();
      break;
    case '/client/orders':
      app.innerHTML = renderClientOrders();
      initClientOrders();
      break;
    case '/client/profile':
      app.innerHTML = renderClientProfile();
      break;
    // ---- RUTAS DE ADMINISTRADOR ----
    case '/admin':
      app.innerHTML = renderAdminHome();
      initAdminHome();
      break;
    case '/admin/categories':
      app.innerHTML = renderAdminCategories();
      initAdminCategories();
      break;
    case '/admin/products':
      app.innerHTML = renderAdminProducts();
      initAdminProducts();
      break;
    case '/admin/orders':
      app.innerHTML = renderAdminOrders();
      initAdminOrders();
      break;
    case '/admin/users':
      app.innerHTML = renderAdminUsers();
      initAdminUsers();
      break;
    // ---- PÁGINA NO ENCONTRADA ----
    default:
      app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center bg-gray-50">
          <div class="text-center">
            <h1 class="text-6xl font-bold text-orange-500 mb-4">404</h1>
            <p class="text-xl text-gray-600 mb-8">Página no encontrada</p>
            <button onclick="window.history.pushState({}, '', '/home'); window.dispatchEvent(new Event('popstate'));" class="text-orange-600 hover:underline cursor-pointer">Volver al inicio</button>
          </div>
        </div>
      `;
      break;
  }
}

window.addEventListener('popstate', render);
render();