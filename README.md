# ApplyTrack - Job Application Management System

ApplyTrack is a MERN stack application for organizing job applications, application
statuses, interview dates, and notes.

## Features

- Public landing page at `/` with a sample-only dashboard preview
- Real registration and login with HttpOnly JWT session cookies
- Protected, personalized dashboard at `/dashboard`
- User-scoped application records and dashboard statistics
- Status overview and progress indicators
- Create, list, edit, and delete applications
- Update Applied, Shortlisted, Interview, Selected, and Rejected statuses
- Search applications by company name
- Filter applications by status
- Store application and interview dates
- Store optional job URL, location, and notes
- Loading, empty, validation, and API error states
- Responsive desktop, tablet, and mobile layouts

## Architecture

The repository has separate React/Vite and Express/Mongoose workspaces:

```text
ApplyTrack/
  client/
  server/
```

The Express backend follows an MVC-oriented structure:

- `src/routes` maps HTTP routes to controllers
- `src/controllers` implements application operations
- `src/models` defines Mongoose validation and data rules
- `src/middleware` provides centralized error and not-found handling
- `src/config` provides database connection setup
- `src/utils` contains reusable async/error helpers
- `src/scripts` provides the explicit legacy-owner migration utility

## Technology

- MongoDB and Mongoose
- Express.js and Node.js
- React.js, Vite, React Router, and Axios
- Tailwind CSS 4 with the Vite plugin
- bcrypt password hashing, JWT sessions, cookie-based CSRF protection, and Axios

The landing page preview uses illustrative examples only. Application records
shown in the dashboard and applications pages continue to come from the API.

## Project structure

```text
ApplyTrack/
  client/
    src/
      api/ applications.js
      components/
      hooks/
      pages/
      styles/
      utils/
      App.jsx
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      utils/
    scripts/
    tests/
  postman/
```

## Setup

1. Install Node.js 20 or newer and MongoDB.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`.
   - Development example: `mongodb://127.0.0.1:27017/applytrack`
   - Keep `CLIENT_ORIGIN=http://localhost:5173`
   - Generate a unique JWT secret from the `server` directory:

     ```bash
     node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
     ```

     Copy the generated value into `JWT_SECRET` in `server/.env`. Keep this
     value private; do not use the example file's blank value or commit the
     local `.env` file.
4. Copy `client/.env.example` to `client/.env`.
5. Start both development apps:

   ```bash
   npm run dev
   ```

## Automated testing

Run backend tests only:

```bash
npm test --workspace server
```

Run frontend tests only:

```bash
npm test --workspace client
```

Run every workspace test and build:

```bash
npm test
npm run build
```

Backend tests use Supertest and mocked Mongoose operations. They do not modify a
production or test MongoDB database. Mocked authentication and ownership tests
cover the API boundaries; no live database data is used.

For live or integration testing, copy `server/.env.test.example` to
`server/.env.test` and configure a dedicated database such as
`mongodb://127.0.0.1:27017/applytrack_test`. Never point test configuration at
the development or production database.

## Final verification record

Recorded automated verification from the existing checkout:

- `npm test` — 34 backend tests and 15 frontend tests passed.
- `npm run build` — Vite production build succeeded.
- `npm run lint --workspace client` — completed with four
  `react(set-state-in-effect)` warnings in session/dashboard/application loading
  effects and the existing application form.
- Postman collection JSON — parsed successfully.

Not claimed:

- Live MongoDB connection or database inspection.
- Running browser/Postman acceptance checks.
- Mobile or screenshot capture against a live browser.

The repository has 34 runnable backend tests and 15 runnable frontend Vitest
tests. Backend coverage includes health, CRUD, validation, auth, CSRF, protected
routes, owner isolation, search/filter/sort, and dashboard statistics.
Frontend coverage includes landing and auth navigation, protected routes,
registration/login, logout failure, dashboard, CRUD, search/filter/status actions,
loading, empty, and error behavior.

## Manual acceptance checks

1. Start MongoDB, copy both environment examples, and run `npm run dev`.
2. Open the API health URL `http://localhost:5000/api/health` and confirm `200`.
3. Register or log in using the authentication UI.
4. Confirm a user's application endpoints reject requests without a session and writes without a valid CSRF token.
5. Add an application and verify its `user` field references the signed-in account; another account must not see or modify it.
6. Confirm the application appears with `Applied` status and its details persist after reload.
7. Edit the application and verify company, role, URL, location, dates, and notes.
8. Set every status and confirm dashboard counts and list cards update.
9. Search for part of a company name and filter by status.
10. Confirm an unmatched search shows the empty state.
11. Submit an empty form and an invalid URL; confirm field-level validation.
12. Request a malformed ID and a missing or other-user ObjectId; confirm `400` or concealed `404`.
13. Delete the application and confirm it disappears after reload.
14. Import `postman/ApplyTrack.postman_collection.json` and run representative authenticated success and failure requests.

## Legacy application ownership

Older application records do not have an owner and are deliberately not assigned
to the first account or any other default user. They remain unavailable through
the authenticated application API until an administrator explicitly maps each
record to an existing account.

1. Back up the database and create an untracked JSON file such as
   `server/legacy-owner-map.local.json` with an explicit mapping for every record:

   ```json
   [
     {
       "applicationId": "64b64c7d5c4b2a0012345678",
       "email": "the-record-owner@example.com"
     }
   ]
   ```

2. Ensure each destination account has already registered. From the `server`
   directory, run the dry-run first:

   ```bash
   npm run migrate:legacy-owners -- --mapping=./legacy-owner-map.local.json
   ```

   The command validates every record and account and prints the proposed
   assignments without writing to MongoDB.
3. Review the mappings against the backup and verified ownership information.
   Only then explicitly apply them:

   ```bash
   npm run migrate:legacy-owners -- --mapping=./legacy-owner-map.local.json --apply --backup-confirmed
   ```

   The script refuses to overwrite an existing owner. The mapping is ignored by
   Git. Do not run this against production without a verified backup and an
   independently reviewed mapping.

## Database verification

Use MongoDB Compass or the MongoDB shell to inspect the development database.
Confirm created applications appear in the `applications` collection, updated
fields are persisted, statuses change correctly, and deleted documents disappear.

Do not use the development database for destructive test cleanup.

## Screenshots

Screenshots are intentionally not placeholder-generated or committed until they
are captured from the running application. The expected acceptance set includes
the landing page, registration, login, personalized dashboard, applications
workspace, add/edit form, delete confirmation, and mobile navigation.

## Known limitations

- Legacy application documents require explicit ownership mapping before they can appear for any account.
- Accounts do not yet have profile editing, account recovery, email verification, or multifactor authentication.
- A production deployment must use HTTPS, private environment secrets, a verified backup, and a reviewed legacy mapping.
- The backend test suite currently mocks Mongoose operations rather than requiring MongoDB.
- Live MongoDB and browser/Postman acceptance checks are not claimed unless the
  commands are run against a real configured environment.
- No screenshots are included until the running UI has been captured locally.

## CodeZero development experience

| Activity | CodeZero assistance | Independently verified | Final outcome |
|---|---|---|---|
| Repository inspection and plan | Planned the separate MERN structure and reviewed the existing empty workspace | Verified the Git remote, `main` branch, empty working tree, Node/npm versions, and repository contents | The existing repository was used; no duplicate clone was created |
| Project foundation | Assisted with React/Vite and Express workspace setup, environment examples, scripts, and health scaffolding | Ran `npm test` and `npm run build --workspace client` | Foundation workspace tests passed; client build succeeded |
| Backend API | Implemented Mongoose model, MVC routes/controllers, validation, error handling, and mocked API tests | Ran `npm test --workspace server` | 12 backend tests passed and 0 failed |
| Frontend application | Built routed dashboard/list/form workflows and Axios integration | Ran client Vitest and the Vite production build | 1 client test passed and the build succeeded |
| Authentication and ownership | Assisted with cookie sessions, bcrypt, CSRF, auth routes, ownership scoping, and isolation tests | Ran backend/frontend suites and a frontend production build | 34 backend and 15 frontend tests passed; build succeeded |
| Personalized UI and applications workspace | Assisted with the dashboard, auth navigation, summary cards, filters, sorting, cards, and states | Ran the full test suite and Vite production build | User-scoped dashboard and applications UI passed automated verification |
| Documentation and Postman verification | Reviewed README/Postman drift and completed the final documentation pass | Ran `npm test` and `npm run build`; live MongoDB/Postman were not claimed without a running configured database | Documentation now states the actual implementation and verification limits |

