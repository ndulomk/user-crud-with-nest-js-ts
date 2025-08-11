import {
  Injectable,
  Inject,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Pool, QueryResult } from 'pg';
import { User } from '../models/user.model';
import { UserData } from '../models/user.interface';

export interface CreateUserDto {
  username: string;
  email: string;
  phone: string;
  password: string;
  role?: string;
  status?: string;
  avatar?: string;
}

/**
 * DTO para atualizar um usuário existente.
 * Todos os campos são opcionais.
 */
export type UpdateUserDto = Partial<
  Omit<UserData, 'id' | 'created_at' | 'updated_at'>
>;

/**
 * DTO para as opções de busca e paginação do método `findAll`.
 */
export interface FindAllUsersDto {
  page?: number;
  limit?: number;
  role?: string;
  status?: string;
  search?: string;
}

/**
 * Interface para o resultado paginado retornado por `findAll`.
 */
export interface PaginatedUsersResult {
  users: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// --- Repositório ---

@Injectable()
export class UserRepository {
  constructor(@Inject('PG_CONNECTION') private readonly db: Pool) {}

  /**
   * Cria um novo usuário no banco de dados.
   * @param userData - Os dados para o novo usuário.
   * @returns A entidade User completa como foi salva no banco.
   */
  async create(userData: CreateUserDto): Promise<User> {
    const query = `
      INSERT INTO users (username, email, phone, password, role, status, avatar)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;
    const values = [
      userData.username,
      userData.email,
      userData.phone,
      userData.password,
      userData.role || 'vendedor',
      userData.status || 'active',
      userData.avatar || null,
    ];

    const result: QueryResult<UserData> = await this.db.query(query, values);
    return new User(result.rows[0]);
  }

  /**
   * Busca um usuário pelo seu ID.
   * @param id - O ID do usuário.
   * @returns A entidade User ou null se não for encontrado.
   */
  async findById(id: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE id = $1;';
    const result: QueryResult<UserData> = await this.db.query(query, [id]);
    return result.rows[0] ? new User(result.rows[0]) : null;
  }

  /**
   * Busca um usuário pelo seu email.
   * @param email - O email do usuário.
   * @returns A entidade User ou null se não for encontrado.
   */
  async findByEmail(email: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE email = $1;';
    const result: QueryResult<UserData> = await this.db.query(query, [email]);
    return result.rows[0] ? new User(result.rows[0]) : null;
  }

  /**
   * Busca um usuário pelo seu nome de usuário.
   * @param username - O nome de usuário.
   * @returns A entidade User ou null se não for encontrado.
   */
  async findByUsername(username: string): Promise<User | null> {
    const query = 'SELECT * FROM users WHERE username = $1;';
    const result: QueryResult<UserData> = await this.db.query(query, [
      username,
    ]);
    return result.rows[0] ? new User(result.rows[0]) : null;
  }

  /**
   * Busca todos os usuários com filtros e paginação.
   * @param options - Opções de filtro e paginação.
   * @returns Um objeto com a lista de usuários e informações de paginação.
   */
  async findAll(options: FindAllUsersDto): Promise<PaginatedUsersResult> {
    const { page = 1, limit = 10, role, status = 'active', search } = options;
    const offset = (page - 1) * limit;

    const queryParams: (string | number)[] = [];
    const whereConditions: string[] = [];
    let paramCounter = 1;

    if (role) {
      whereConditions.push(`role = $${paramCounter++}`);
      queryParams.push(role);
    }
    if (status) {
      whereConditions.push(`status = $${paramCounter++}`);
      queryParams.push(status);
    }
    if (search) {
      whereConditions.push(
        `(username ILIKE $${paramCounter} OR email ILIKE $${paramCounter})`,
      );
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(' AND ')}`
        : '';

    const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause};`;
    const dataQuery = `
      SELECT * FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramCounter++} OFFSET $${paramCounter++};
    `;

    const countParams = [...queryParams];
    const dataParams = [...queryParams, limit, offset];

    const [countResult, dataResult] = await Promise.all([
      this.db.query<{ total: string }>(countQuery, countParams),
      this.db.query<UserData>(dataQuery, dataParams),
    ]);
    const total = parseInt(countResult.rows[0].total, 10);
    const users = dataResult.rows.map((row) => new User(row));

    return {
      users,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Atualiza os dados de um usuário.
   * @param id - O ID do usuário a ser atualizado.
   * @param updates - Um objeto com os campos a serem atualizados.
   * @returns A entidade User com os dados atualizados.
   * @throws NotFoundException se o usuário não for encontrado.
   */
  async update(id: string, updates: UpdateUserDto): Promise<User> {
    const setFields: string[] = [];
    const values: (string | number | Date)[] = [];
    let counter = 1;

    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        setFields.push(`${key} = $${counter++}`);
        values.push(value);
      }
    }

    if (setFields.length === 0) {
      throw new BadRequestException(
        'Nenhum campo válido para atualização foi fornecido.',
      );
    }

    setFields.push(`updated_at = CURRENT_TIMESTAMP`);

    const query = `
      UPDATE users
      SET ${setFields.join(', ')}
      WHERE id = $${counter}
      RETURNING *;
    `;

    const result: QueryResult<UserData> = await this.db.query(query, [
      ...values,
      id,
    ]);

    if (result.rowCount === 0) {
      throw new NotFoundException(`Usuário com ID "${id}" não encontrado.`);
    }

    return new User(result.rows[0]);
  }

  /**
   * Deleta um usuário do banco de dados (hard delete).
   * @param id - O ID do usuário a ser deletado.
   * @returns A entidade do usuário que foi deletado.
   * @throws NotFoundException se o usuário não for encontrado.
   */
  async delete(id: string): Promise<User> {
    const query = 'DELETE FROM users WHERE id = $1 RETURNING *;';
    const result: QueryResult<UserData> = await this.db.query(query, [id]);
    if (result.rowCount === 0) {
      throw new NotFoundException(`Usuário com ID "${id}" não encontrado.`);
    }
    return new User(result.rows[0]);
  }
}
