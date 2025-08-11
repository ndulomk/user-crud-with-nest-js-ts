import { config } from 'dotenv';

// Load environment variables from .env.test file
config({ path: '.env.test' });

// Global mocks or setup can go here
jest.setTimeout(10000);

beforeEach(() => {
  // Reset all mocks before each test
  jest.clearAllMocks();
});

afterAll(() => {
  // Cleanup after all tests are done
});