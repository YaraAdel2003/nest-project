import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Res,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import type { Response } from 'express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { RoleGuard } from '../common/guards/role.guard';
import { Role } from '../common/decorators/role.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

// Multer storage config — defined once and reused
const multerConfig = {
  storage: diskStorage({
    destination: './uploads', // folder where files will be stored on disk
    filename: (req, file, cb) => {
      // Create unique filename: timestamp + original extension
      // e.g. 1716900000000.jpg
      const uniqueName = `${Date.now()}${extname(file.originalname)}`;
      cb(null, uniqueName);
    },
  }),
  fileFilter: (req, file, cb) => {
    // Only allow image files
    if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
      return cb(new Error('Only image files are allowed!'), false);
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
};

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // POST /users — create new user (no auth required for signup)
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // GET /users — get all users (admin only)
  @Get()
  @UseGuards(AuthGuard, RoleGuard) // first checks token, then checks role
  @Role('admin') // only users with role='admin' can access
  findAll() {
    return this.usersService.findAll();
  }

  // GET /users/me — get the currently logged-in user's profile
  @Get('me')
  @UseGuards(AuthGuard)
  getMe(@CurrentUser() user) {
    // @CurrentUser() extracts req.user which was set by AuthGuard after JWT validation
    return user;
  }

  // GET /users/:id — get a specific user
  @Get(':id')
  @UseGuards(AuthGuard)
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  // PATCH /users/:id — update a user
  @Patch(':id')
  @UseGuards(AuthGuard)
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  // DELETE /users/:id — delete a user
  @Delete(':id')
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  // POST /users/:id/avatar — upload profile image (task 12)
  @Post(':id/avatar')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image', multerConfig))
  // FileInterceptor('image') means it reads from the form-data field named 'image'
  uploadAvatar(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new Error('No file uploaded');
    return this.usersService.saveAvatar(id, file.filename);
  }

  // GET /users/:id/avatar — serve the user's profile image (task 13)
  @Get(':id/avatar')
  async getAvatar(@Param('id') id: string, @Res() res: Response) {
    const user = await this.usersService.findOne(id);

    if (!user.avatar) {
      return res.status(404).json({ message: 'No avatar uploaded' });
    }

    // sendFile serves the actual image file from the uploads directory
    // join(__dirname) builds the absolute path regardless of where the app runs
    const filePath = join(__dirname, '..', '..', 'uploads', user.avatar);
    return res.sendFile(filePath);
  }
}
