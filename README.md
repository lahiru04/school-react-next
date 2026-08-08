# School Admin Web

Next.js (App Router, JavaScript/JSX — no TypeScript) admin console for the
[`school-sb`](https://github.com/lahiru04/school-sb) Spring Boot API. Built
with **Material UI (MUI v5)**.

Lets you view, add, edit and delete: Grades, Subjects, Terms, Classes,
Students, Term Results, and Users, plus login against the JWT `/api/auth/login`
endpoint.

## 1. Configure the API URL

The backend runs with `server.servlet.context-path=/school`, so the base URL
must include that segment.

```bash
cp .env.local.example .env.local
```

`.env.local`:
```
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/school
```

## 2. Install & run

```bash
npm install
npm run dev
```

Open http://localhost:3000 — you'll be redirected to `/login`.

Log in with a user from your `school_db` seed data (per the backend README,
e.g. `admin` / `admin`).

## 3. Backend CORS / prerequisites

Make sure the Spring Boot app is actually running (`mvn spring-boot:run`) and
reachable at the URL in `.env.local`. `WebConfig` already allows all origins
for `/api/**`, so no changes are needed there for local dev.

## How it maps to the API

| Frontend section | Endpoint                          | Notes |
|---|---|---|
| Grades    | `/api/grades`    | `gradeId` is a client-assigned PK (6–13), not auto-generated |
| Subjects  | `/api/subjects`  | |
| Terms     | `/api/terms`     | |
| Classes   | `/api/classes` + `/api/classes/by-grade/{gradeId}` | form posts flat `gradeId`; table shows nested `grade.gradeName` from GET responses |
| Students  | `/api/students` + `/api/students/by-class/{classId}` | form posts flat `classId`; table shows nested `schoolClass.className` |
| Term Results | `/api/results` + `/api/results/by-student/{studentId}` | form posts flat `studentId`/`subjectId`/`termId`; table shows nested objects |
| Users     | `/api/users`     | create uses `UserRequestDTO` (password required); edit uses `UserUpdateDTO` (password optional, username locked) |
| Auth      | `/api/auth/login` | JWT stored in `localStorage`; sent back exactly as returned (already prefixed `Bearer_...`), matching `JwtAuthenticationFilter` |

Every response is unwrapped from the backend's `ApiResponse` envelope
(`{ result, data, error }`) in `src/lib/apiClient.js`. GET requests are public
per `SecurityConfig`; POST/PUT/DELETE requests attach the stored JWT.

## Project structure

```
src/
  app/
    layout.jsx          Root layout (MUI theme + Auth provider)
    page.jsx             Dashboard with links to each module
    login/page.jsx        Login form
    [entity]/page.jsx     Generic CRUD page (grades/subjects/terms/classes/students/results/users)
  components/
    ThemeRegistry.jsx     MUI theme + emotion cache for App Router
    AppShell.jsx          Top bar + side nav
    ProtectedRoute.jsx    Redirects to /login if not authenticated
    DataTable.jsx         Generic table (config-driven columns)
    EntityFormDialog.jsx  Generic create/edit dialog (config-driven fields, resolves FK dropdowns)
    ConfirmDialog.jsx     Delete confirmation
  context/
    AuthContext.jsx       Login state, token storage
  lib/
    apiClient.js           fetch wrapper matching ApiResponse envelope + JWT header
    entities.js             Per-resource config: endpoint, columns, form fields, payload mapping
```

To add a new resource later, add one entry to `src/lib/entities.js` — the
`[entity]` route, table, and form dialog all pick it up automatically.
