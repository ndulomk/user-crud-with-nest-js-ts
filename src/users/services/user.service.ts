import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { QueryUserDto } from '../dto/query-user.dto';
import { User } from '../models/user.model';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    // Validate required fields
    if (!createUserDto.username || typeof createUserDto.username !== 'string') {
      throw new BadRequestException(
        'Username is required and must be a string',
      );
    }
    if (!createUserDto.email || typeof createUserDto.email !== 'string') {
      throw new BadRequestException('Email is required and must be a string');
    }
    if (!createUserDto.phone || typeof createUserDto.phone !== 'string') {
      throw new BadRequestException('Phone is required and must be a string');
    }
    if (
      !createUserDto.password ||
      typeof createUserDto.password !== 'string' ||
      createUserDto.password.trim() === ''
    ) {
      throw new BadRequestException(
        'Password is required and must be a non-empty string',
      );
    }

    const existingEmail = await this.userRepository.findByEmail(
      createUserDto.email,
    );
    if (existingEmail) {
      throw new ConflictException('Email já está em uso');
    }

    const existingUsername = await this.userRepository.findByUsername(
      createUserDto.username,
    );
    if (existingUsername) {
      throw new ConflictException('Username já está em uso');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    const userData = {
      ...createUserDto,
      password: hashedPassword,
    };

    return await this.userRepository.create(userData);
  }

  async findAll(queryParams: QueryUserDto): Promise<{
    users: User[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    return await this.userRepository.findAll(queryParams);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário');
    }
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException('Usuário');
    }

    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      if (typeof updateUserDto.email !== 'string') {
        throw new BadRequestException('Email must be a string');
      }
      const emailInUse = await this.userRepository.findByEmail(
        updateUserDto.email,
      );
      if (emailInUse) {
        throw new ConflictException('Email já está em uso');
      }
    }

    if (
      updateUserDto.username &&
      updateUserDto.username !== existingUser.username
    ) {
      if (typeof updateUserDto.username !== 'string') {
        throw new BadRequestException('Username must be a string');
      }
      const usernameInUse = await this.userRepository.findByUsername(
        updateUserDto.username,
      );
      if (usernameInUse) {
        throw new ConflictException('Username já está em uso');
      }
    }

    if (updateUserDto.password) {
      if (
        typeof updateUserDto.password !== 'string' ||
        updateUserDto.password.trim() === ''
      ) {
        throw new BadRequestException('Password must be a non-empty string');
      }
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    return await this.userRepository.update(id, updateUserDto);
  }

  async remove(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundException('Usuário');
    }

    return await this.userRepository.delete(id);
  }
}
