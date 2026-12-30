const path = require('node:path');

const phone = require('./jest.config.js');

const app = path.join(__dirname, 'apps/example/node_modules');

// `*.html.test.tsx` draws a component as a server does, with the React Native Web and react-dom the example app has.
module.exports = {
  testEnvironment: 'node',
  globals: { __DEV__: true },
  roots: ['<rootDir>/packages/ui/src'],
  testRegex: '\\.html\\.test\\.tsx$',
  moduleFileExtensions: ['web.tsx', 'web.ts', 'web.js', 'tsx', 'ts', 'js', 'json'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/packages/ui/src/$1',
    '^react-native$': path.join(app, 'react-native-web'),
    '^(react|react-dom)(/.*)?$': path.join(app, '$1$2'),
  },
  resolver: phone.resolver,
  transform: { '\\.[jt]sx?$': 'babel-jest' },
  transformIgnorePatterns: phone.transformIgnorePatterns,
  testTimeout: phone.testTimeout,
};
