import { Injectable, NotFoundException } from '@nestjs/common';

type InMemoryCourse = any;

@Injectable()
export class InMemoryCoursesService {
  private courses: InMemoryCourse[] = [];
  private nextId = 1;

  async create(dto: any) {
    const course = {
      ...dto,
      _id: String(Math.random()).slice(2),
      students: [],
    };
    this.courses.push(course);
    return course;
  }

  async findAll() {
    return this.courses;
  }

  async findOne(id: string) {
    const course = this.courses.find((c) => c._id === id);
    if (!course) throw new NotFoundException(`Course #${id} not found`);
    return course;
  }

  async update(id: string, dto: any) {
    const idx = this.courses.findIndex((c) => c._id === id);
    if (idx === -1) throw new NotFoundException(`Course #${id} not found`);
    this.courses[idx] = { ...this.courses[idx], ...dto };
    return this.courses[idx];
  }

  async remove(id: string) {
    const idx = this.courses.findIndex((c) => c._id === id);
    if (idx === -1) throw new NotFoundException(`Course #${id} not found`);
    const [removed] = this.courses.splice(idx, 1);
    return removed;
  }

  async enrollStudent(courseId: string, userId: string) {
    const course = await this.findOne(courseId);
    if (!course.students.includes(userId)) course.students.push(userId);
    return course;
  }
}
