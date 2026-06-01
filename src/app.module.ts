import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose'; // ← import this
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { CoursesModule } from './courses/courses.module';
import { AuthModule } from './auth/auth.module';

const useInMemory = process.env.USE_IN_MEMORY !== 'false';
const mongoUri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/nestlab';

@Module({
  imports: [
    // Connect to MongoDB only when using explicit database mode
    ...(useInMemory ? [] : [MongooseModule.forRoot(mongoUri)]),

    UsersModule,
    CoursesModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // useValue — inject static config
    { provide: 'APP_CONFIG', useValue: { port: 4000, appName: 'nest-lab' } },
    // useFactory — compute or create a value at runtime
    {
      provide: 'DB_CONNECTION',
      useFactory: () => ({ host: 'localhost', port: 27017 }),
    },
    // useClass — alias AppService via a different token (demonstration)
    { provide: 'AppServiceAlias', useClass: AppService },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply logger middleware to every single route ('*')
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}

//* useValue — inject a static value
// Use this when you just want to inject a simple value or object.
// providers: [
//   {
//     provide: 'APP_CONFIG',
//     useValue: { port: 4000, appName: 'My App' },
//   },
// ],

//^ useClass — swap one class for another
// Use this when you want NestJS to use a different class instead of the original one. Very useful for testing.
// providers: [
// {
//   provide: UsersService,
//   useClass: MockUsersService,
// },
// ],

//& useFactory — inject a value created by a factory function
// Use this when creating the value requires some logic or async work — like connecting to a database.
// providers: [
//   {
//     provide: 'DB_CONNECTION',
//     useFactory: () => {
//       return { host: 'localhost', port: 5432 };
//     },
//   },
// ],
