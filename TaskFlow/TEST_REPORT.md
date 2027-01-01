# TaskFlow Backend API Test Report

- **Run date:** 2027-01-01
- **Command:** `Set-Location TaskFlow\backend; npm test`
- **Runner:** Vitest 5.1.2 with Supertest and `mongodb-memory-server`
- **Database:** Ephemeral in-memory MongoDB instance; application database was not used.
- **Test files:** 1 passed
- **Tests:** 36 passed, 0 failed
- **Duration:** 3.00 seconds (final pre-submission run)

Coverage includes all five REST endpoints, successful CRUD operations, persisted writes, response status codes, malformed and invalid request bodies, empty and whitespace-only titles, invalid ObjectIds, missing records, invalid deadlines, invalid priority/status values, and validation on both create and update.

The final pre-submission run emitted no Mongoose deprecation warning after replacing `new: true` with `returnDocument: 'after'`. No production database records were read, changed, or removed by the tests.
