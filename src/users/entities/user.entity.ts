import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

// @Schema() tells Mongoose this class maps to a MongoDB collection
@Schema({ timestamps: true }) // timestamps: true adds createdAt and updatedAt automatically
export class User extends Document {
  // @Prop() marks each property as a MongoDB field

  @Prop({ required: true })
  firstName!: string;

  @Prop({ required: true })
  lastName!: string;

  @Prop({ required: true, min: 0, max: 120 })
  age!: number;

  @Prop({ required: true, unique: true }) // unique: true means no two users can share an email
  email!: string;

  @Prop({ unique: true })
  seqId!: number;

  @Prop({ required: true })
  password!: string; // will be stored as bcrypt hash, never plain text

  @Prop({ default: null }) // optional field, null by default
  avatar!: string;

  // Many-to-many: a user can be enrolled in many courses
  // ref: 'Course' tells Mongoose which model to populate when you call .populate('courses')
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Course' }], default: [] })
  courses!: Types.ObjectId[];

  @Prop({ default: 'user' }) // role used by RoleGuard: 'user' or 'admin'
  role!: string;
}

// SchemaFactory creates the actual Mongoose schema from the class definition
export const UserSchema = SchemaFactory.createForClass(User);
