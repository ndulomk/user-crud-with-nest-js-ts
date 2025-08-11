// user.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from '../src/users/services/user.service';
import { UserRepository } from '../src/users/repositories/user.repository'; 
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('UserService', () => {
  let service: UserService;
  let repository: jest.Mocked<UserRepository>;

  const mockUser = {
    id: '1',
    username: 'testuser',
    email: 'test@example.com',
    phone: '1234567890',
    password: 'hashedpassword',
    toJSON: jest.fn().mockReturnValue({
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      phone: '1234567890'
    })
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findById: jest.fn(),
            findByEmail: jest.fn(),
            findByUsername: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    repository = module.get(UserRepository);

    // Mock bcrypt.hash
    (bcrypt.hash as jest.Mock) = jest.fn().mockResolvedValue('hashedpassword');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a user successfully', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'password123',
      };

      repository.findByEmail.mockResolvedValue(null);
      repository.findByUsername.mockResolvedValue(null);
      repository.create.mockResolvedValue(mockUser);

      const result = await service.create(createUserDto);

      expect(repository.findByEmail).toHaveBeenCalledWith(createUserDto.email);
      expect(repository.findByUsername).toHaveBeenCalledWith(createUserDto.username);
      expect(bcrypt.hash).toHaveBeenCalledWith(createUserDto.password, 10);
      expect(repository.create).toHaveBeenCalledWith({
        ...createUserDto,
        password: 'hashedpassword',
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw BadRequestException for missing username', async () => {
      const createUserDto = {
        email: 'test@example.com',
        phone: '1234567890',
        password: 'password123',
      } as any;

      await expect(service.create(createUserDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw ConflictException for duplicate email', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'password123',
      };

      repository.findByEmail.mockResolvedValue(mockUser);

      await expect(service.create(createUserDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const queryParams = { page: 1, limit: 10 };
      const mockResult = {
        users: [mockUser],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      };

      repository.findAll.mockResolvedValue(mockResult);

      const result = await service.findAll(queryParams);

      expect(repository.findAll).toHaveBeenCalledWith(queryParams);
      expect(result).toEqual(mockResult);
    });
  });

  describe('findOne', () => {
    it('should return a user by id', async () => {
      repository.findById.mockResolvedValue(mockUser);

      const result = await service.findOne('1');

      expect(repository.findById).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a user successfully', async () => {
      const updateUserDto = { username: 'updateduser' };
      const updatedUser = { ...mockUser, username: 'updateduser' };

      repository.findById.mockResolvedValue(mockUser);
      repository.findByUsername.mockResolvedValue(null);
      repository.update.mockResolvedValue(updatedUser);

      const result = await service.update('1', updateUserDto);

      expect(repository.findById).toHaveBeenCalledWith('1');
      expect(repository.findByUsername).toHaveBeenCalledWith('updateduser');
      expect(repository.update).toHaveBeenCalledWith('1', updateUserDto);
      expect(result).toEqual(updatedUser);
    });

    it('should hash password if provided', async () => {
      const updateUserDto = { password: 'newpassword' };

      repository.findById.mockResolvedValue(mockUser);
      repository.update.mockResolvedValue(mockUser);

      await service.update('1', updateUserDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('newpassword', 10);
      expect(repository.update).toHaveBeenCalledWith('1', {
        password: 'hashedpassword',
      });
    });
  });

  describe('remove', () => {
    it('should delete a user successfully', async () => {
      repository.findById.mockResolvedValue(mockUser);
      repository.delete.mockResolvedValue(mockUser);

      const result = await service.remove('1');

      expect(repository.findById).toHaveBeenCalledWith('1');
      expect(repository.delete).toHaveBeenCalledWith('1');
      expect(result).toEqual(mockUser);
    });

    it('should throw NotFoundException if user not found', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.remove('1')).rejects.toThrow(NotFoundException);
    });
  });
});