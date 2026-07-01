export interface Category {
  id: number;
  name: string;
  description: string;
}

export type CategoryCreateDto = Omit<Category, "id">;

export type CategoryEditDto = Partial<CategoryCreateDto>;

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  stock: number;
  image: string;
  available: boolean;
  categoryName: string;
}
export interface ProductCreateDto extends Omit<Product, "id" | "categoryName"> {
  categoryId: number;
}

export type ProductEditDto = Partial<ProductCreateDto>;

export interface User {
  id: number;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
}

export interface UserCreateDto extends Omit<User, "id"> {
  password: string;
}

export interface UserEditDto extends Partial<Omit<User, "id" | "role">> {
  password?: string;
}

export type LoginDto = Pick<UserCreateDto, "email" | "password">;

export interface OrderDetail {
  productId: number;
  productName?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface OrderDetailCreateDto {
  productId: number;
  quantity: number;
}

export interface Order {
  id: number;
  userId: number;
  userName: string;
  userLastName: string;
  paymentMethod: PaymentMethod;
  status: Status;
  date: string;
  total: number;
  details: OrderDetail[];
  address: string;
  phone: string;
  notes?: string;
}

export interface OrderCreateDto {
  userId: number;
  address: string;
  phone: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  status: Status;
  details: OrderDetailCreateDto[];
}

export interface OrderEditDto {
  status?: Status;
  paymentMethod?: PaymentMethod;
}

export type Status = "PENDIENTE" | "CONFIRMADO" | "TERMINADO" | "CANCELADO";
export type Role = "ADMIN" | "USUARIO";
export type PaymentMethod = "TARJETA" | "TRANSFERENCIA" | "EFECTIVO";
