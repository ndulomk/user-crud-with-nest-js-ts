export const moduleFileExtensions = ['js', 'json', 'ts'];
export const rootDir = '.';
export const testEnvironment = 'node';
export const testRegex = '.(spec|test).ts$';
export const transform = {
  '^.+\\.(t|j)s$': 'ts-jest',
};
export const moduleNameMapper = {
  '^@/(.*)$': '<rootDir>/src/$1',
};
export const collectCoverage = true;
export const coverageDirectory = './coverage';
export const coverageThreshold = {
  global: {
    branches: 80,
    functions: 80,
    lines: 80,
    statements: 80,
  },
};
export const coveragePathIgnorePatterns = [
  '/node_modules/',
  '/dist/',
  '/test/',
  '/migrations/',
  'main.ts',
  '.module.ts',
  '.dto.ts',
  '.entity.ts',
  '.mock.ts',
];
export const setupFilesAfterEnv = ['<rootDir>/test/setup.ts'];