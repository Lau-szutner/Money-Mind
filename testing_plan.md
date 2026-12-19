## Goal Description
Create a comprehensive testing strategy for the **Money‑Mind** application, covering all existing backend and frontend functionality that has been implemented to date. The plan will define the types of tests, target files, tooling, test organization, and verification steps to ensure high confidence in the codebase before any new feature development or refactoring.

## User Review Required
> [!IMPORTANT] This plan proposes adding **new test suites** (Jest for backend, Cypress for frontend) and **increasing test coverage**. The changes will introduce new development dependencies and CI steps. Please confirm if this aligns with your project goals and whether you prefer any alternative testing frameworks.

## Open Questions
> [!WARNING] **Test Environment Setup** – Do you have an existing CI pipeline (GitHub Actions, GitLab CI, etc.) where these tests should be integrated? If not, should we generate a basic GitHub Actions workflow?
> [!WARNING] **Database for Integration Tests** – Should tests run against an in‑memory SQLite DB, a Docker‑ized Postgres instance, or a mock/sequelize stub?
> [!WARNING] **Frontend Test Scope** – Do you want end‑to‑end tests for critical user flows (e.g., login, creating a transaction) in addition to component/unit tests?

## Proposed Changes
---
### Backend Tests
#### [MODIFY] `backend/package.json`
```diff
@@
   "scripts": {
-    "test": "echo \"Error: no test specified\" && exit 1"
+    "test": "jest --coverage",
+    "test:watch": "jest --watch"
   },
   "devDependencies": {
+    "jest": "^29.0.0",
+    "supertest": "^6.3.0",
+    "sqlite3": "^5.1.0",
+    "dotenv": "^16.0.0"
   }
``` 

#### [NEW] `backend/jest.config.js`
```js
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['**/controllers/**/*.js', '**/models/**/*.js', '**/utils/**/*.js'],
  globalSetup: './test/setup.js',
};
```

#### [NEW] `backend/test/setup.js`
```js
const { sequelize } = require('../models');

module.exports = async () => {
  await sequelize.sync({ force: true });
};
```

#### [NEW] Additional Jest test files (examples)
- `backend/test/auth.test.js` – tests the JWT authentication middleware using supertest.
- `backend/test/category.controller.test.js` – unit tests for category CRUD endpoints.
- `backend/test/transaction.integration.test.js` – integration test that creates a user, a wallet, and a transaction, asserting DB state.

---
### Frontend Tests
#### [MODIFY] `frontend/package.json`
```diff
@@
   "scripts": {
-    "dev": "next dev",
-    "build": "next build",
-    "start": "next start"
+    "dev": "next dev",
+    "build": "next build",
+    "start": "next start",
+    "test": "jest",
+    "test:watch": "jest --watch",
+    "e2e": "cypress open"
   },
   "devDependencies": {
+    "@testing-library/react": "^14.0.0",
+    "@testing-library/jest-dom": "^6.0.0",
+    "jest": "^29.0.0",
+    "cypress": "^13.0.0"
   }
``` 

#### [NEW] `frontend/jest.config.js`
```js
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
};
```

#### [NEW] `frontend/jest.setup.js`
```js
import '@testing-library/jest-dom';
```

#### [NEW] Sample component test `frontend/src/components/__tests__/LoginForm.test.js`
```js
import { render, screen, fireEvent } from '@testing-library/react';
import LoginForm from '@/components/LoginForm';

test('renders login form and submits', async () => {
  render(<LoginForm />);
  const email = screen.getByLabelText(/email/i);
  const password = screen.getByLabelText(/password/i);
  fireEvent.change(email, { target: { value: 'test@example.com' } });
  fireEvent.change(password, { target: { value: 'secret' } });
  fireEvent.click(screen.getByRole('button', { name: /login/i }));
  // Add mock fetch/assertion as needed
});
```

#### [NEW] Cypress end‑to‑end test `frontend/cypress/integration/login_spec.js`
```js
describe('Login flow', () => {
  it('allows a user to login', () => {
    cy.visit('/login');
    cy.get('input[name=email]').type('test@example.com');
    cy.get('input[name=password]').type('secret');
    cy.get('button[type=submit]').click();
    cy.url().should('include', '/dashboard');
  });
});
```

---
### CI Integration (Optional)
#### [NEW] `.github/workflows/ci.yml`
```yaml
name: CI
on: [push, pull_request]
jobs:
  backend-tests:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: backend
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
  frontend-tests:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: npm ci
      - run: npm test
      - name: Run Cypress
        uses: cypress-io/github-action@v5
        with:
          start: npm run dev
          wait-on: http://localhost:3000
          wait-on-timeout: 120
```

## Verification Plan
### Automated Tests
- Run `npm run test` in `backend` – expect all Jest suites to pass and coverage ≥ 80%.
- Run `npm run test` in `frontend` – expect component tests to pass.
- Execute `npm run e2e` (Cypress) – all end‑to‑end specs should pass in headless mode.
- Verify CI workflow succeeds on a fresh clone.

### Manual Verification
1. Start the backend server (`npm run dev` in `backend`) and ensure no runtime errors.
2. Open the frontend (`npm run dev` in `frontend`) and manually perform a login, create a transaction, and view wallet summary.
3. Confirm the database reflects the operations (check SQLite file or console logs).
4. Review the generated coverage reports for any critical gaps.

---
**Next Steps**
- Incorporate any required tooling preferences based on answers to the open questions.
- Add the new test files and configurations.
- Run the test suites locally and address failures.
- Commit and push changes; enable CI if desired.
