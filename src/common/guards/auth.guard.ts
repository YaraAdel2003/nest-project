import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    // JwtService is used to verify and decode the JWT token
    private jwtService: JwtService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    // Authorization header must be: "Bearer <token>"
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    // Extract the token part after "Bearer "
    const token = authHeader.split(' ')[1];

    try {
      // jwtService.verify() will throw if the token is expired or tampered with
      const payload = this.jwtService.verify(token, {
        secret: 'MY_SUPER_SECRET_KEY', // must match the secret used to sign
      });

      // Attach the decoded payload to the request object
      // This is how @CurrentUser() decorator gets the user info (task 19)
      request.user = payload;

      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
