import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User, UserSchema } from './entities/user.entity';
import { CounterSchema } from '../common/schemas/counter.schema';
import { InMemoryUsersService } from './in-memory-users.service';
import { Model } from 'mongoose';
import { AuthModule } from '../auth/auth.module'; // to use JwtService in AuthGuard
import { JwtModule } from '@nestjs/jwt';

const useInMemoryUsers = process.env.USE_IN_MEMORY !== 'false';

@Module({
  imports: [
    // Register user-related schemas only when using MongoDB
    ...(useInMemoryUsers
      ? []
      : [
          MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: 'Counter', schema: CounterSchema },
          ]),
        ]),
    // Import AuthModule so JwtService is available for AuthGuard
    forwardRef(() => AuthModule), // forwardRef avoids circular dependency
    // Register JwtModule to provide JwtService
    JwtModule.register({
      secret: 'MY_SUPER_SECRET_KEY', // must match the secret in auth.module.ts
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [UsersController],
  providers: [
    ...(useInMemoryUsers
      ? [
          {
            provide: UsersService,
            useClass: InMemoryUsersService,
          },
        ]
      : [
          {
            provide: UsersService,
            useFactory: (userModel: Model<User>, counterModel: Model<any>) => {
              return new UsersService(userModel, counterModel);
            },
            inject: [getModelToken(User.name), getModelToken('Counter')],
          },
        ]),
  ],
  exports: [UsersService], // export so AuthModule can use UsersService
})
export class UsersModule {}
