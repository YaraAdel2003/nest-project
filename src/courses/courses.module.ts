import { Module } from '@nestjs/common';
import { MongooseModule, getModelToken } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt'; // ← add this
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { Course, CourseSchema } from './entities/course.entity';
import { UsersModule } from '../users/users.module';
import { InMemoryCoursesService } from './in-memory-courses.service';
import { Model } from 'mongoose';

const useInMemoryCourses = process.env.USE_IN_MEMORY !== 'false';

@Module({
  imports: [
    ...(useInMemoryCourses
      ? []
      : [
          MongooseModule.forFeature([
            { name: Course.name, schema: CourseSchema },
          ]),
        ]),
    UsersModule,

    // JwtModule gives JwtService to AuthGuard inside this module
    JwtModule.register({
      secret: 'MY_SUPER_SECRET_KEY', // must match the secret in auth.module.ts
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [CoursesController],
  providers: [
    ...(useInMemoryCourses
      ? [
          {
            provide: CoursesService,
            useClass: InMemoryCoursesService,
          },
        ]
      : [
          {
            provide: CoursesService,
            useFactory: (courseModel: Model<Course>) => {
              return new CoursesService(courseModel);
            },
            inject: [getModelToken(Course.name)],
          },
        ]),
  ],
  exports: [CoursesService],
})
export class CoursesModule {}
