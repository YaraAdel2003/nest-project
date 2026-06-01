import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Course extends Document {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true, min: 0, max: 100 })
  grade!: number;

  // Many-to-many: a course can have many enrolled students (users)
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  students!: Types.ObjectId[];
}

export const CourseSchema = SchemaFactory.createForClass(Course);
