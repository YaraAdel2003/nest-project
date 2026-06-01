import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// createParamDecorator creates a custom @Param-style decorator
// It receives (data, context) — data is what you pass to the decorator, e.g. @CurrentUser('email')
export const CurrentUser = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user; // This was set by AuthGuard

    // If called as @CurrentUser('email'), return only user.email
    // If called as @CurrentUser(), return the full user object
    return data ? user?.[data] : user;
  },
);

// Usage examples:
// @CurrentUser()         → returns full { sub, role, ... } from JWT
// @CurrentUser('role')   → returns just the role string
