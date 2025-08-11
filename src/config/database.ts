import { Pool } from 'pg';
import { CustomLoggerService } from 'src/shared/logger.service';

const logger = new CustomLoggerService();
const pool = new Pool({
  user: 'edgar',
  host: 'localhost',
  database: 'egdb',
  password: '123456',
  port: 5432,
  ssl: false,
});
pool.on('connect', () => {
  logger.log('Connected to PostgreSQL database', 'Database');
});

pool.on('error', (err) => {
  logger.error(
    'Error connecting to PostgreSQL database',
    err.stack,
    'Database',
  );
  process.exit(-1);
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    logger.error('Initial connection test failed', err.stack, 'Database');
  } else {
    logger.log(
      `Initial connection test succeeded: ${JSON.stringify(res.rows[0])}`,
      'Database',
    );
  }
});

export default {
  query: (text: string, params?: any[]) => pool.query(text, params),
  pool,
};
