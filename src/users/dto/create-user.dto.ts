import {
  IsString,
  IsEmail,
  IsNumber,
  IsNotEmpty,
  MinLength,
  Min,
  Max,
} from 'class-validator';

export class CreateUserDto {
  @IsString() // must be a string
  @IsNotEmpty() // must not be empty
  firstName !: string;

  @IsString()
  @IsNotEmpty()
  lastName !: string;

  @IsNumber()
  @Min(0) // age cannot be negative
  @Max(120)
  age !: number;

  @IsEmail() // validates email format (e.g. user@example.com)
  email !: string;

  @IsString()
  @MinLength(6) // password must be at least 6 characters
  password !: string;
}
