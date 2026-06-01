import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty() // name must not be empty or whitespace
  name !: string;

  @IsNumber()
  @Min(0) // grade cannot be less than 0
  @Max(100) // grade cannot be more than 100
  grade !: number; 
}
