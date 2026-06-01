import { PartialType } from '@nestjs/mapped-types';
// PartialType makes ALL fields from CreateUserDto optional
// This means you can PATCH with just { "firstName": "Ahmed" } without sending all other fields
import { CreateUserDto } from './create-user.dto';

export class UpdateUserDto extends PartialType(CreateUserDto) {}
