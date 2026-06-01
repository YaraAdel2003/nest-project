import { Module, forwardRef } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UsersModule } from '../users/users.module'; // to use UsersService

@Module({
  imports: [
    forwardRef(() => UsersModule), // circular dependency with UsersModule

    // Register JwtModule with a secret key and expiry
    // In production, use: secret: process.env.JWT_SECRET
    JwtModule.register({
      secret: 'MY_SUPER_SECRET_KEY', // replace with env variable in production
      signOptions: { expiresIn: '7d' }, // token expires in 7 days
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [JwtModule], // export so AuthGuard can verify tokens
})
export class AuthModule {}
