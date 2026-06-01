import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose'; // inject mongoose model
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs'; // for password hashing
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    // @InjectModel injects the Mongoose Model for 'User' collection
    // This gives us: this.userModel.find(), .create(), .findById() etc.
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel('Counter') private counterModel: Model<any>,
  ) {}

  async create(data: CreateUserDto): Promise<User> {
    // Check if email already exists
    const exists = await this.userModel.findOne({ email: data.email });
    if (exists) {
      // ConflictException → HTTP 409
      throw new ConflictException('Email already in use');
    }

    // Hash the password before saving — NEVER store plain text passwords
    // bcrypt.hash(password, saltRounds): saltRounds=10 is a good security/performance balance
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Generate an incremental numeric ID using a counters collection
    const counter = await this.counterModel
      .findOneAndUpdate(
        { _id: 'userId' },
        { $inc: { seq: 1 } },
        { upsert: true, new: true },
      )
      .exec();

    const nextSeq = counter?.seq ?? 1;

    const user = new this.userModel({
      ...data,
      password: hashedPassword,
      seqId: nextSeq,
    });
    return user.save(); // saves to MongoDB
  }

  async findAll(): Promise<User[]> {
    // .populate('courses') replaces the ObjectId references in courses[]
    // with the actual Course documents — this is the many-to-many join
    return this.userModel.find().populate('courses').exec();
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userModel.findById(id).populate('courses').exec();
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    // Used by AuthService to find user during login
    return this.userModel.findOne({ email }).exec();
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    // If password is being updated, hash the new one
    if (dto.password) {
      dto.password = await bcrypt.hash(dto.password, 10);
    }
    const user = await this.userModel
      .findByIdAndUpdate(id, dto, { new: true }) // new: true → returns the updated document
      .exec();
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async remove(id: string): Promise<User> {
    const user = await this.userModel.findByIdAndDelete(id).exec();
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async saveAvatar(id: string, filename: string): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(id, { avatar: filename }, { new: true })
      .exec();
    if (!user) throw new NotFoundException(`User #${id} not found`);
    return user;
  }

  async enrollCourse(userId: string, courseId: string): Promise<User> {
    // $addToSet adds courseId to the courses array ONLY if it's not already there
    // This prevents duplicate enrollments
    const updated = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $addToSet: { courses: courseId } },
        { new: true },
      )
      .populate('courses')
      .exec();
    if (!updated) throw new NotFoundException(`User #${userId} not found`);
    return updated;
  }
}
