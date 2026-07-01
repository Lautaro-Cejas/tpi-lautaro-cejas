import type { User } from "../types/api";

const AUTH_KEY = "food_store_user";

export function loginUser(user: User | null): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function logoutUser(): void {
  localStorage.clear();
}

export function getCurrentUser(): User | null {
  const userStr = localStorage.getItem(AUTH_KEY);
  return userStr ? JSON.parse(userStr) : null;
}

export function isAuthenticated(): boolean {
  return getCurrentUser() !== null;
}

export function isAdmin(): boolean {
  const user = getCurrentUser();
  return user !== null && user.role === 'ADMIN';
}

export function updateCurrentUser(modifiedUser: User | null): void {
  const currentUser = getCurrentUser();
  if (currentUser) {
    const updatedUser = { ...currentUser, ...modifiedUser };
    localStorage.setItem(AUTH_KEY, JSON.stringify(updatedUser));
  }
}