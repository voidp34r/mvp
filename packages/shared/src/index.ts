export type UserRole = "admin" | "user";

export interface Pagination { page: number; pageSize: number; }

export enum Role {
  ADMIN = "admin",
  USER = "user",
}

export interface AuthUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}
