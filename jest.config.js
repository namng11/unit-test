/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // CSS thì vẫn dùng styleMock (object rỗng)
    '\\.(css|less|scss|sass)$': '<rootDir>/tests/styleMock.js',
    '^swiper.*$': '<rootDir>/tests/styleMock.js',
    
    // UI Libraries có chứa hàm (như createToaster) thì phải dùng Proxy Mock
    '^@chakra-ui/.*$': '<rootDir>/tests/proxyMock.js',
    '^lucide-react$': '<rootDir>/tests/proxyMock.js',
  },
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
      },
    }],
  },
  transformIgnorePatterns: [
    '/node_modules/',
  ],
  
  collectCoverageFrom: [
    'src/app/api/books/**/*.ts',
  ],
  coverageReporters: ['text'],
};
