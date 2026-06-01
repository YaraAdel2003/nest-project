import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RoleGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Read metadata set by @Role('admin') or @Roles(...)
    const singleRole = this.reflector.get<string>('role', context.getHandler());
    const roles = this.reflector.get<string[]>('roles', context.getHandler());

    // If no role-related metadata is present, skip the check
    if (!singleRole && (!roles || roles.length === 0)) return true;

    const request = context.switchToHttp().getRequest();
    const userRole = request.user?.role;

    if (singleRole && userRole !== singleRole) {
      throw new ForbiddenException(
        `Access denied. Required role: ${singleRole}`,
      );
    }

    if (roles && roles.length > 0 && !roles.includes(userRole)) {
      throw new ForbiddenException(
        `Access denied. Required one of roles: ${roles.join(',')}`,
      );
    }

    return true;
  }
}
