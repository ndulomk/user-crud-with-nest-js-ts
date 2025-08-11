import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserService } from '../services/user.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { QueryUserDto } from '../dto/query-user.dto';
import { CustomLoggerService } from '../../shared/logger.service';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly logger: CustomLoggerService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    this.logger.log(
      `Creating new user with username: ${createUserDto.username}`,
      'UserController',
    );

    const user = await this.userService.create(createUserDto);
    this.logger.log(
      `User created successfully with ID: ${user.id}`,
      'UserController',
    );

    return {
      success: true,
      message: 'Usuário criado com sucesso',
      data: user.toJSON(),
    };
  }

  @Get()
  async findAll(@Query() queryParams: QueryUserDto) {
    this.logger.log(
      `Fetching users with params: ${JSON.stringify(queryParams)}`,
      'UserController',
    );

    const result = await this.userService.findAll(queryParams);
    this.logger.log(
      `Found ${result.total} users, returning page ${result.page}/${result.totalPages}`,
      'UserController',
    );

    return {
      success: true,
      message: 'Usuários encontrados',
      data: {
        users: result.users.map((user) => user.toJSON()),
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: result.totalPages,
        },
      },
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    this.logger.log(`Fetching user with ID: ${id}`, 'UserController');

    const user = await this.userService.findOne(id);
    this.logger.log(
      `User found with ID: ${id}, username: ${user.username}`,
      'UserController',
    );

    return {
      success: true,
      message: 'Usuário encontrado',
      data: user.toJSON(),
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    this.logger.log(
      `Updating user with ID: ${id}, fields: ${Object.keys(updateUserDto).join(', ')}`,
      'UserController',
    );

    const user = await this.userService.update(id, updateUserDto);
    this.logger.log(
      `User updated successfully with ID: ${id}`,
      'UserController',
    );

    return {
      success: true,
      message: 'Usuário atualizado com sucesso',
      data: user.toJSON(),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    this.logger.log(`Deleting user with ID: ${id}`, 'UserController');

    await this.userService.remove(id);
    this.logger.log(
      `User deleted successfully with ID: ${id}`,
      'UserController',
    );

    return {
      success: true,
      message: 'Usuário removido com sucesso',
    };
  }
}
