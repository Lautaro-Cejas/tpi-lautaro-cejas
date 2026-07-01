import type { CartItem } from "../types/cart";

const CART_KEY = "food_store_cart";

export function getCart(): CartItem[] {
  const cart = localStorage.getItem(CART_KEY);
  return cart ? JSON.parse(cart) : [];
}

export function saveCart(cart: CartItem[]): void {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(product: {
  id: number;
  name: string;
  price: number;
  image: string;
  stock: number;
}): boolean {
  const cart = getCart();
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity += 1;
    } else {
      console.warn("Stock máximo alcanzado");
      if (window.showAlert) {
        window.showAlert("Límite de Stock", `No puedes agregar más unidades.`, true, false);
      }
      return false;
    }
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
  return true;
}

export function updateQuantity(id: number, quantity: number) {
  let cart = getCart();
  const item = cart.find((i) => i.id === id);

  if (item) {
    if (quantity > item.stock) {
      if (window.showAlert) {
        window.showAlert(
          "Límite de Stock", 
          `No puedes agregar más. Ya se alcanzó el máximo disponible.`, 
          true, 
          false
        );
      }
      item.quantity = item.stock;
    } else if (quantity <= 0) {
      cart = cart.filter((i) => i.id !== id);
    } else {
      item.quantity = quantity;
    }
    
    saveCart(cart);
  }
}

export function clearCart(): void {
  localStorage.removeItem(CART_KEY);
}

export function getCartTotal(): number {
  const cart = getCart();
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}
