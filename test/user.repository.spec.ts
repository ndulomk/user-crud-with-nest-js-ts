// user.repository.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { UserRepository } from '../src/users/repositories/user.repository';
import { Pool } from 'pg';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { User } from '../src/users/models/user.model';

describe('UserRepository', () => {
  let repository: UserRepository;
  let pool: jest.Mocked<Pool>;

  const mockUserData = {
    id: '1',
    username: 'testuser',
    email: 'test@example.com',
    phone: '1234567890',
    password: 'hashedpassword',
    role: 'user',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date(),
  };

  beforeEach(async () => {
    pool = {
      query: jest.fn(),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRepository,
        {
          provide: 'PG_CONNECTION',
          useValue: pool,
        },
      ],
    }).compile();

    repository = module.get<UserRepository>(UserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const createUserDto = {
        username: 'testuser',
        email: 'test@example.com',
        phone: '1234567890',
        password: 'password123',
      };

      pool.query.mockResolvedValueOnce({ rows: [mockUserData], rowCount: 1 } as any);

      const result = await repository.create(createUserDto);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO users'),
        expect.arrayContaining([
          'testuser',
          'test@example.com',
          '1234567890',
          'password123',
          'vendedor',
          'active',
          null,
        ])
      );
      expect(result).toBeInstanceOf(User);
    });
  });

  describe('findById', () => {
    it('should return a user by id', async () => {
      pool.query.mockResolvedValueOnce({ rows: [mockUserData], rowCount: 1 } as any);

      const result = await repository.findById('1');

      expect(pool.query).toHaveBeenCalledWith('SELECT * FROM users WHERE id = $1;', ['1']);
      expect(result).toBeInstanceOf(User);
    });

    it('should return null if user not found', async () => {
      pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

      const result = await repository.findById('1');

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated users with default values', async () => {
      const countResult = { rows: [{ total: '10' }], rowCount: 1 };
      const dataResult = { rows: [mockUserData], rowCount: 1 };

      pool.query
        .mockResolvedValueOnce(countResult as any)
        .mockResolvedValueOnce(dataResult as any);

      const result = await repository.findAll({});

      expect(pool.query).toHaveBeenCalledTimes(2);
      expect(result.users).toHaveLength(1);
      expect(result.total).toBe(10);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });

    it('should apply filters when provided', async () => {
      const countResult = { rows: [{ total: '1' }], rowCount: 1 };
      const dataResult = { rows: [mockUserData], rowCount: 1 };

      pool.query
        .mockResolvedValueOnce(countResult as any)
        .mockResolvedValueOnce(dataResult as any);

      const result = await repository.findAll({
        page: 2,
        limit: 5,
        role: 'admin',
        search: 'test',
      });

      expect(pool.query).toHaveBeenCalledTimes(2);
      expect(result.page).toBe(2);
      expect(result.limit).toBe(5);
    });
  });

  describe('update', () => {
    it('should update user fields', async () => {
      const updatedUser = { ...mockUserData, username: 'updateduser' };
      pool.query.mockResolvedValueOnce({ rows: [updatedUser], rowCount: 1 } as any);

      const result = await repository.update('1', { username: 'updateduser' });

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE users'),
        expect.arrayContaining(['updateduser', '1'])
      );
      expect(result).toBeInstanceOf(User);
      expect(result.username).toBe('updateduser');
    });

    it('should throw NotFoundException if user not found', async () => {
      pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

      await expect(repository.update('1', { username: 'updateduser' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('should delete a user', async () => {
      pool.query.mockResolvedValueOnce({ rows: [mockUserData], rowCount: 1 } as any);

      const result = await repository.delete('1');

      expect(pool.query).toHaveBeenCalledWith(
        'DELETE FROM users WHERE id = $1 RETURNING *;',
        ['1']
      );
      expect(result).toBeInstanceOf(User);
    });

    it('should throw NotFoundException if user not found', async () => {
      pool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

      await expect(repository.delete('1')).rejects.toThrow(NotFoundException);
    });
  });
});