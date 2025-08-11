import { Module } from '@nestjs/common';
import { Pool } from 'pg';

const dbProvider = {
  provide: 'PG_CONNECTION',
  useFactory: () => {
    return new Pool({
      user: 'edgar',
      host: 'localhost',
      database: 'egdb',
      password: '123456',
      port: 5432,
    });
  },
};

@Module({
  providers: [dbProvider],
  exports: [dbProvider],
})
export class DatabaseModule {}
