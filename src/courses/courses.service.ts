import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course } from './entities/course.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(@InjectModel(Course.name) private courseModel: Model<Course>) {}

  async create(dto: CreateCourseDto): Promise<Course> {
    const course = new this.courseModel(dto);
    return course.save();
  }

  async findAll(): Promise<Course[]> {
    // Populate students to show full user objects instead of just IDs
    return this.courseModel.find().populate('students').exec();
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseModel
      .findById(id)
      .populate('students')
      .exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);
    return course;
  }

  async update(id: string, dto: UpdateCourseDto): Promise<Course> {
    const course = await this.courseModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);
    return course;
  }

  async remove(id: string): Promise<Course> {
    const course = await this.courseModel.findByIdAndDelete(id).exec();
    if (!course) throw new NotFoundException(`Course #${id} not found`);
    return course;
  }

  async enrollStudent(courseId: string, userId: string): Promise<Course> {
    const updated = await this.courseModel
      .findByIdAndUpdate(
        courseId,
        { $addToSet: { students: userId } },
        { new: true },
      )
      .populate('students')
      .exec();
    if (!updated) throw new NotFoundException(`Course #${courseId} not found`);
    return updated;
  }
}
