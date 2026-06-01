import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';

type InMemoryUser = any;

@Injectable()
export class InMemoryUsersService {
  private users: InMemoryUser[] = [];
  private nextId = 1;

  async create(data: any) {
    const exists = this.users.find((u) => u.email === data.email);
    if (exists) throw new ConflictException('Email already in use');

    const hashed = await bcrypt.hash(data.password, 10);
    const user = {
      ...data,
      password: hashed,
      seqId: this.nextId++,
      _id: String(Math.random()).slice(2),
      courses: [],
      avatar: null,
      role: data.role ?? 'user',
    };
    this.users.push(user);
    return user;
  }

  async findAll() {
    return this.users;
  }

  async findOne(id: string) {
    const user = this.users.find((u) => u._id === id || u.seqId === Number(id));
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async findByEmail(email: string) {
    return this.users.find((u) => u.email === email) ?? null;
  }

  async update(id: string, dto: any) {
    const idx = this.users.findIndex(
      (u) => u._id === id || u.seqId === Number(id),
    );
    if (idx === -1) throw new NotFoundException(`User #${id} not found`);
    if (dto.password) dto.password = await bcrypt.hash(dto.password, 10);
    this.users[idx] = { ...this.users[idx], ...dto };
    return this.users[idx];
  }

  async remove(id: string) {
    const idx = this.users.findIndex(
      (u) => u._id === id || u.seqId === Number(id),
    );
    if (idx === -1) throw new NotFoundException(`User #${id} not found`);
    const [removed] = this.users.splice(idx, 1);
    return removed;
  }

  async saveAvatar(id: string, filename: string) {
    const user = await this.findOne(id);
    user.avatar = filename;
    return user;
  }

  async enrollCourse(userId: string, courseId: string) {
    const user = await this.findOne(userId);
    if (!user.courses.includes(courseId)) user.courses.push(courseId);
    return user;
  }
}
