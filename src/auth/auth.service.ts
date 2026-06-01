import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async signup(dto: CreateUserDto) {
    // Create user — UsersService already hashes the password
    const user = await this.usersService.create(dto);

    // Sign a JWT containing the user's id and role
    // This token is sent back to the client to use in future requests
    const token = this.jwtService.sign({ sub: user._id, role: user.role });

    return { user, token };
  }

  async login(email: string, password: string) {
    // Find user by email
    const user = await this.usersService.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // bcrypt.compare checks if the plain-text password matches the stored hash
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
      // Note: same error message for both cases — don't reveal which is wrong
    }

    // Create JWT payload and sign it
    const token = this.jwtService.sign({ sub: user._id, role: user.role });

    return { user, token };
  }
}
