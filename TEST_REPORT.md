# TaskFlow Automated Test Report

## Report Status

| Item | Value |
|---|---|
| Assessment | Frigga Cloud Software Developer Intern |
| Project | TaskFlow — Smart Task Management System |
| Framework | Vitest 5.1.2 |
| API testing | Supertest 7.3.2 |
| Database | mongodb-memory-server 12.1.0 |
| Test file | `TaskFlow/backend/tests/tasks.test.js` |
| Test files | 1 |
| Total tests | 36 |
| Passed | 36 |
| Failed | 0 |
| Pass rate | 100% |
| Verified assessment duration | 2.25 seconds |
| Final pre-submission run | 36 passed, 0 failed in 3.00 seconds |

The supplied assessment result is recorded above. The final pre-submission run after the Mongoose warning fix passed all 36 tests in 3.00 seconds. Exact duration varies by machine and process startup.

## Test Environment

- Node.js ES module backend.
- Vitest runs the suite with verbose reporting.
- Supertest sends requests directly to the exported Express app.
- `mongodb-memory-server` starts a temporary MongoDB binary.
- Mongoose connects to the ephemeral test URI.
- `Task.deleteMany({})` cleans only the isolated test database before each test.
- Mongoose disconnects and the memory server stops in `afterAll`.
- The application database and existing task records are not used or modified.

The suite currently uses a test database on a single ephemeral server rather than an external MongoDB instance.

## Test Command

```powershell
cd TaskFlow\backend
npm test
```

The package script is:

```json
"test": "vitest run --reporter=verbose"
```

## Test Case Coverage

### Endpoint and CRUD Tests

| Test case | Expected result | Actual result |
|---|---|---|
| `GET /api/tasks` with no records | 200 and `[]` | Passed |
| `POST /api/tasks` with valid task data | 201, saved response, persisted MongoDB record | Passed |
| `GET /api/tasks` with multiple records | 200 and newest-first list | Passed |
| `GET /api/tasks/:id` with valid ID | 200 and matching task | Passed |
| `PUT /api/tasks/:id` with valid changes | 200, updated response, persisted update | Passed |
| `DELETE /api/tasks/:id` with valid ID | 204 and record removed | Passed |

### Invalid ObjectIds and Missing IDs

| Test case | Expected result | Actual result |
|---|---|---|
| GET/PUT/DELETE malformed ObjectId | 400 and invalid-ID message | Passed |
| GET/PUT/DELETE valid but missing ObjectId | 404 and “Task not found” | Passed |

### Request Body Validation

| Test case | Expected result | Actual result |
|---|---|---|
| POST/PUT empty object | 400 | Passed |
| POST/PUT unknown-only fields | 400 | Passed |
| POST/PUT `null` body | 400 | Passed |
| POST/PUT array body | 400 | Passed |
| POST/PUT empty title | 400 and stored task unchanged on update | Passed |
| POST/PUT whitespace-only title | 400 and stored task unchanged on update | Passed |
| POST/PUT malformed JSON | 400 and invalid-JSON message | Passed |

### Deadline, Priority, and Status Validation

| Test case | Expected result | Actual result |
|---|---|---|
| POST impossible or malformed deadlines | 400 with deadline message | Passed |
| POST numeric or descriptive deadline | 400 | Passed |
| POST empty deadline | 201 and deadline is `null` | Passed |
| POST invalid priority | 400 | Passed |
| POST invalid status | 400 | Passed |
| PUT invalid priority/status/deadline | 400 and original stored values preserved | Passed |

## Summary

| Metric | Result |
|---|---:|
| Total | 36 |
| Passed | 36 |
| Failed | 0 |
| Pass rate | 100% |
| Previously supplied assessment run | 2.25 seconds |
| Final pre-submission run | 3.00 seconds |

Execution duration varies by machine and MongoDB startup.

## Testing Limitations

- Coverage is focused on backend REST API behavior.
- There are no frontend component, browser interaction, or end-to-end Playwright/Cypress tests.
- There is no authentication test coverage because the current application does not implement authentication.
- Tests do not cover the application’s real MongoDB instance.
- The suite does not currently add authentication, authorization, pagination, or server-side search test cases because those features are not present.
- The deprecated Mongoose `new: true` update option was replaced with `returnDocument: 'after'`; the final suite run showed no Mongoose deprecation warning.

## Author

**Vennapureddy Laxman**  
Vaagdevi College of Engineering  
CSE (Artificial Intelligence and Machine Learning), B.Tech 4th Year  
Frigga Cloud Software Developer Intern
