# PaperFlow Backend

Authentication + Workspace foundation for PaperFlow (Phase 1).

Node.js / Express / MongoDB (Mongoose) / JWT / bcryptjs.

## Requirements

- Node.js >= 20 (required by the Google GenAI SDK; tested on v22)
- MongoDB >= 6 (local install, or a running container)

## Environment variables

Copy `.env.example` to `.env` and fill in real values:

| Variable         | Description                                      | Example                               |
| ---------------- | ------------------------------------------------ | ------------------------------------- |
| `PORT`           | HTTP port for the API                            | `5000`                                |
| `MONGO_URI`      | MongoDB connection string                        | `mongodb://127.0.0.1:27017/paperflow` |
| `JWT_SECRET`     | Secret used to sign JWTs (never commit real one) | `a-long-random-secret`                |
| `JWT_EXPIRES_IN` | Token lifetime (jsonwebtoken syntax)             | `7d`                                  |
| `GOOGLE_CLIENT_ID` | Google OAuth Web Client ID for GIS sign-in (no client secret required) | Set locally; must match the frontend |
| `GEMINI_API_KEY` | Server-side Google AI Studio API key              | Set locally; never expose to frontend |
| `GEMINI_MODEL`   | Gemini model identifier                           | `gemini-4-hydrogen`                   |

AI routes return a configuration error when `GEMINI_API_KEY` is missing. The
model defaults to `gemini-4-hydrogen` when `GEMINI_MODEL` is unset.

## Installation

```bash
cd backend
npm install
```

## Development

```bash
npm run dev    # node --watch
```

Start with plain Node:

```bash
npm start
```

## MongoDB setup

Local MongoDB (no auth, default port):

```bash
mongod --dbpath <your-db-directory>
```

Or via Docker:

```bash
docker run -d --name paperflow-mongo -p 27017:27017 mongo:7
```

## API endpoints

| Method | Endpoint              | Auth | Description                           |
| ------ | --------------------- | ---- | ------------------------------------- |
| GET    | `/api/health`         | No   | Health check                          |
| POST   | `/api/auth/register`  | No   | Register a teacher                    |
| POST   | `/api/auth/login`     | No   | Login with email + password           |
| POST   | `/api/auth/google`    | No   | Verify a Google Identity Services ID token |
| GET    | `/api/auth/me`        | Yes  | Return the current authenticated user |
| POST   | `/api/workspaces`     | Yes  | Create a workspace                    |
| GET    | `/api/workspaces`     | Yes  | List current teacher's workspaces     |
| GET    | `/api/workspaces/:id` | Yes  | Get one workspace (owner only)        |
| PUT    | `/api/workspaces/:id` | Yes  | Update a workspace (owner only)       |
| DELETE | `/api/workspaces/:id` | Yes  | Delete a workspace (owner only)       |
| GET    | `/api/questions/diagnostics/cns` | Yes + allow-listed email | Temporary CNS status/unit counts only |

The temporary CNS diagnostic requires the caller's authenticated JWT and an
exact email match in the backend-only `QUESTION_DIAGNOSTICS_ALLOWED_EMAILS`
comma-separated environment variable. It returns counts and unit labels only;
it never returns question text, credentials, user records, or database settings.
Remove the route, controller, authorization middleware, and environment setting
after the production diagnosis is complete.

### Authentication format

Send the JWT in the `Authorization` header:

```
Authorization: Bearer <token>
```

All protected endpoints return `401` for missing, malformed, invalid or expired tokens.

### Register

````
POST /api/auth/register
{
  "name": "Prof. Sharma",
cd backend
npm run dev
}

`npm run dev` starts the portable MongoDB found on this machine when port 27017
is free, creates `%TEMP%\paperflow-db` if needed, and then starts the backend
watcher. If MongoDB is already listening on 27017, it is reused. Press `Ctrl+C`
to stop the backend and any MongoDB process started by this command.

If MongoDB is moved, set its path for the session before starting:

```powershell
$env:MONGOD_PATH = "C:\path\to\mongod.exe"
npm run dev
````

To run only the backend watcher when MongoDB is already managed separately:

```bash
npm run dev:backend
```

```

### Login

```

POST /api/auth/login
{
"email": "teacher@example.com",
"password": "password123"
}

```

### Workspace create

```

POST /api/workspaces
{
"name": "Data Structures",
"description": "CS-301 workspace",
"subject": "Data Structures",
"course": "B.Tech CSE",
"branch": "Computer Science",
"semester": "Semester 4",
"examType": "End Semester",
"totalMarks": 100,
"difficulty": "medium",
"units": ["Arrays", "Trees", "Graphs"]
}

````

## Response format

Success:

```json
{ "success": true, "data": { } }
````

Error:

```json
{ "success": false, "message": "Readable error message" }
```

Passwords are never returned by the API.

## Quality

```bash
npm run lint
```

## AI provider setup

Create a Gemini API key in Google AI Studio and set `GEMINI_API_KEY` in the
backend environment. Set `GEMINI_MODEL` only when choosing a different supported
model. These are backend-only settings; do not add them to frontend environment
variables. AI generation requires an owned, valid, locked blueprint and uses
only the selected subject's configured units and course outcomes.
