export {};

declare global {
  interface Window {
    // --- Auth ---
    handleLogin: (event: Event) => void;
    handleRegister: (event: Event) => void;

    // --- Utilidades ---
    showAlert: (
      title: string,
      message: string,
      isError: boolean,
      redirect?: boolean,
    ) => void;
    closeAlert: () => void;
    showConfirm: (title: string, message: string) => Promise<boolean>;

    // --- Admin: Sidebar ---
    handleAdminLogout: () => void;
    navigateTo: (path: string, event?: Event) => void;

    // --- Admin: Categorías ---
    openCategoryModal: (id: number | null) => void;
    closeCategoryModal: () => void;
    saveCategory: (event: Event) => void;
    deleteCategory: (id: number) => void;

    // --- Admin: Productos ---
    openProductModal: (id: number | null) => void;
    closeProductModal: () => void;
    saveProduct: (event: Event) => Promise<void>;
    deleteProduct: (id: number) => Promise<void>;

    // --- Admin: Pedidos ---
    changeOrderStatus: (id: number, newStatus: Status ) => Promise<void>;
    openDetailModal: (id: number) => void;
    closeDetailModal: () => void;
    filterOrders: (event: Event) => void;
    updateOrderStatus: (id: number) => Promise<void>;

    // --- Admin: Usuarios ---
    deleteAdminUser: (id: number) => Promise<void>;

    // -- Cliente: Navbar ---
    handleLogout: () => void;

    // --- Cliente: Home (Catálogo) ---
    addToCartHome: (id: number) => void;
    filterByCategory: (categoryName: string) => void;
    searchProducts: (event: Event) => void;
    orderProducts: (event: Event) => void;

    // --- Cliente: Pedidos ---
    openOrderDetailModal: (id: number) => void;
    closeOrderDetailModal: () => void;
    cancelClientOrder: (id: number) => Promise<void>;

    // --- Cliente: Carrito ---
    handleUpdateQuantity: (id: number, quantity: number) => void;
    handleClearCart: () => void;
    handleCheckout: (event: Event) => Promise<void>;

    // --- Cliente: Detalle de Producto ---
    changeQuantity: (amount: number) => void;
    handleAddToCart: () => void;

    // --- Cliente: Perfil ---
    handleProfileUpdate: (event: Event) => Promise<void>;
  }
}