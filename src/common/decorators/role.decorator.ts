import { SetMetadata } from '@nestjs/common';

// Define a type-safe Role enum to avoid typos like 'Adimn' vs 'admin'
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

// Custom Roles decorator — attaches metadata to a route handler
// The key 'roles' is read by RoleGuard using Reflector
export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);

// Usage in controller:
// @Roles(UserRole.ADMIN)        → only admins
// @Roles(UserRole.ADMIN, UserRole.USER) → both roles allowed

// Keep the old Role decorator for backwards compatibility:
export const Role = (role: string) => SetMetadata('role', role);
