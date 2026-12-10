# Raahi Frontend

The frontend web application for **Raahi**, a ride-hailing platform connecting **Users** (passengers) and **Riders** (drivers). Built with React, Vite, Tailwind CSS, and React Router, it implements the responsive welcome screen, User and Rider authentication flows, session persistence, and protected dashboard starter pages.

---

## Tech Stack

- **Framework:** React (`react`, `react-dom`)
- **Build Tool:** Vite (`@vitejs/plugin-react`)
- **Routing:** `react-router-dom`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **HTTP Client:** Native `fetch` wrapped in `src/services/api.js`

---

## Folder Structure

```text
Frontend/
├── .env                          # Local environment config (VITE_BASE_URL) — keep private
├── index.html                    # Root HTML shell
├── package.json                  # Dependencies and npm scripts
└── src/
    ├── main.jsx                  # App entry point; wraps <App /> in UserProvider, RiderProvider, BrowserRouter
    ├── App.jsx                   # Route definitions (public and protected routes)
    ├── index.css                 # Tailwind CSS entry import
    ├── assets/
    │   ├── raahi-home-bg.jpg     # 9:16 portrait illustration for mobile welcome screen
    │   └── raahi-home-bg-wide.jpg# 1:1 illustration for tablet & desktop welcome screen
    ├── components/
    │   ├── AuthFields.jsx        # Reusable FormField, PasswordField (with Show/Hide), FormStatusBanner
    │   ├── AuthLayout.jsx        # Responsive auth page layout (single column -> split desktop panel)
    │   ├── ProtectedGate.jsx     # Shared auth guard (loading spinner + redirect if unauthenticated)
    │   ├── UserProtectedWrapper.jsx  # Protects User-only routes
    │   └── RiderProtectedWrapper.jsx # Protects Rider-only routes
    ├── context/
    │   ├── useRoleAuth.js        # Shared hook managing token, profile hydration, signIn, signUp, logout
    │   ├── UserContext.jsx       # React context + useUser() hook for passenger sessions
    │   └── RiderContext.jsx      # React context + useRider() hook for driver sessions
    ├── pages/
    │   ├── Home.jsx              # Welcome landing screen ("/")
    │   ├── UserSignin.jsx        # Passenger sign-in form ("/user/signin")
    │   ├── UserSignup.jsx        # Passenger registration form ("/user/signup")
    │   ├── UserHome.jsx          # Protected passenger dashboard ("/user/home")
    │   ├── RiderSignin.jsx       # Driver sign-in form ("/rider/signin")
    │   ├── RiderSignup.jsx       # Driver + vehicle registration form ("/rider/signup")
    │   └── RiderHome.jsx         # Protected driver dashboard ("/rider/home")
    ├── services/
    │   ├── api.js                # Central fetch wrapper, Bearer header injection, error normalization
    │   └── authService.js        # Endpoint methods for /users/* and /riders/*
    └── utils/
        └── authValidation.js     # Client-side field validators and API error helper
```

---

## Routes

| Path | Page | Access | Purpose |
| --- | --- | --- | --- |
| `/` | `Home` | Public | Raahi welcome screen with **Continue** CTA to `/user/signin` |
| `/user/signin` | `UserSignin` | Public | Passenger sign-in (`email`, `password`) |
| `/user/signup` | `UserSignup` | Public | Passenger registration (`fullname`, `email`, `password`) |
| `/user/home` | `UserHome` | Protected (`UserProtectedWrapper`) | Passenger dashboard + sign-out |
| `/rider/signin` | `RiderSignin` | Public | Driver sign-in (`email`, `password`) |
| `/rider/signup` | `RiderSignup` | Public | Driver + vehicle registration (`fullname`, `email`, `password`, `vehicle`) |
| `/rider/home` | `RiderHome` | Protected (`RiderProtectedWrapper`) | Driver dashboard + vehicle summary + sign-out |

---

## Responsive Design & Color System

- **Palette:** Deep Forest Teal (`#0B2B2C` / `#0B3B3C`), Sage-Mint (`#DCEEE8` / `#EDF6F3`), Warm Ivory (`#FAFDFB`), Muted Slate-Teal (`#486364`), and Marigold (`#E89B3C`).
- **Welcome Screen (`Home.jsx`):**
  - **Mobile (`< 640px`):** Full-bleed vertical hero (`raahi-home-bg.jpg`) with a rounded bottom action sheet.
  - **Tablet Portrait (`640px–1023px`):** Switches via `<picture>` to `raahi-home-bg-wide.jpg` so the artwork stays centered without awkward cropping.
  - **Tablet Landscape & Desktop (`>= 1024px`):** Switches to a 12-column editorial split with copy/CTA on the left and full-height artwork on the right.
- **Auth Screens (`AuthLayout.jsx`):**
  - **Mobile (`< 640px`):** Clean single-column stacked form with `min-h-12` (48px+) touch targets.
  - **Tablet (`640px–1023px`):** Centered framed card on a soft `#EDF6F3` backdrop.
  - **Desktop (`>= 1024px`):** 12-column split—centered form workspace on the left (`lg:col-span-7`) and a deep forest-teal brand showcase panel on the right (`lg:col-span-5`).

---

## How Data Flows: From Form Input to Database (and Back)

If you are new to this codebase, here is the exact lifecycle of user or rider data from the moment someone types into a form until it is saved in MongoDB and reused across pages.

```text
[1. Page Form State]
   UserSignup / RiderSignup / Signin
        │  validates inputs via authValidation.js
        ▼
[2. Auth Context]
   UserContext / RiderContext -> useRoleAuth.js
        │  calls signUp(payload) or signIn(payload)
        ▼
[3. API Service Layer]
   authService.js -> apiRequest() in api.js
        │  sends JSON over fetch (POST /users/register, etc.)
        ▼
[4. Backend API & Database]
   Express Routes -> express-validator -> Controller -> Service -> Mongoose -> MongoDB
        │  returns 201/200 JSON: { message, user | rider, token }
        ▼
[5. Session & Protected Views]
   useRoleAuth persists token -> navigates to /user/home or /rider/home
```

### Step 1: Controlled Form State & Client-Side Validation
Every form stores field values in React `useState` (`formData`) and updates them through `handleChange(field)`:
- Typing into an input updates `formData` and clears any previous validation error on that specific field.
- On submit (`handleSubmit`), `event.preventDefault()` stops a browser page reload and runs helpers from `src/utils/authValidation.js`:
  - `validateEmail`: checks non-empty valid email format.
  - `validatePassword`: checks required password (and minimum 6 characters on registration).
  - `validateTextLength`: checks trimmed minimum lengths (`firstname >= 3`, `lastname >= 3` when required/provided, `vehicleColor >= 3`, `vehiclePlate >= 5`).
  - `RiderSignup` also checks `vehicleType` (`"car"`, `"auto"`, or `"bike"`) and `validateCapacity` (whole number `>= 1`).
- If any check fails, inline error messages render under the offending fields (`aria-invalid="true"` + `role="alert"`) and **no network request is sent**.

### Step 2: Building the Request Payload
Once client validation passes, each page builds a clean `payload` matching the backend schema:
- **User Sign In (`/users/login`):**
  ```json
  { "email": "...", "password": "..." }
  ```
- **User Sign Up (`/users/register`):**
  ```json
  {
    "fullname": { "firstname": "...", "lastname": "..." },
    "email": "...",
    "password": "..."
  }
  ```
  *(Note: `lastname` is omitted if left blank.)*
- **Rider Sign In (`/riders/login`):**
  ```json
  { "email": "...", "password": "..." }
  ```
- **Rider Sign Up (`/riders/register`):**
  ```json
  {
    "fullname": { "firstname": "...", "lastname": "..." },
    "email": "...",
    "password": "...",
    "vehicle": {
      "color": "...",
      "plate": "...",
      "capacity": 4,
      "vehicleType": "car"
    }
  }
  ```

### Step 3: Sending the Request (`Context` -> `authService` -> `apiRequest`)
1. The page sets `isSubmitting = true` (disabling the submit button to prevent double clicks) and calls `signUp(payload)` or `signIn(payload)` from `useUser()` or `useRider()`.
2. `UserContext` and `RiderContext` both delegate to `useRoleAuth.js`, which calls the matching method in `src/services/authService.js`.
3. `authService.js` calls `apiRequest()` in `src/services/api.js`:
   - Prepends `import.meta.env.VITE_BASE_URL` (for example `http://localhost:4000`).
   - Sends `Content-Type: application/json` and `credentials: "include"`.
   - Sets `includeAuth: false` for `/login` and `/register`, and attaches `Authorization: Bearer <token>` from `localStorage.getItem("token")` for protected requests (`/profile`, `/logout`).

### Step 4: Backend Validation, Hashing, and Saving to MongoDB
When the JSON payload reaches the backend:
1. Express runs `express-validator` rules on the route; invalid data immediately returns `400` with `{ errors: [...] }`.
2. The controller checks for an existing account with that email (`409` if already registered).
3. On registration, the plain-text password is **hashed with bcrypt** before writing to MongoDB.
4. Mongoose validates the schema and stores the document in MongoDB.
5. The backend removes the `password` field from the response object, signs a JWT, and returns `201` (register) or `200` (login) with `{ message, user | rider, token }`. (Login endpoints also set an auth cookie.)

### Step 5: Error Mapping (If Something Fails)
If the backend returns an error (`400`, `401`, `409`, `500`) or the server is unreachable:
- `apiRequest()` throws an `ApiError` containing `status`, `message`, and `fieldErrors`.
- `DEFAULT_FIELD_MAP` in `src/services/api.js` translates backend paths like `"fullname.firstname"` or `"vehicle.plate"` into frontend keys (`"firstname"`, `"vehiclePlate"`).
- `applyApiError()` puts field errors onto the matching inputs and shows the general error message in `FormStatusBanner`.

### Step 6: Session Persistence, Protected Routes, and Sign Out
1. **Storing Session:** On success, `persistSession()` in `useRoleAuth.js` saves the JWT under `localStorage.getItem("token")` and `"user"` or `"rider"` under `raahi_role`, updates React context state (`user` or `rider`), and navigates to `/user/home` or `/rider/home`.
2. **Page Refresh / Reload:** On app startup, `useRoleAuth.js` checks `token` and `raahi_role` in `localStorage`. If a session exists for that role, it automatically calls `GET /users/profile` or `GET /riders/profile` with the Bearer token to re-populate `user`/`rider`. If the token is rejected (`401`), `clearSession()` clears local storage and redirects to sign-in.
3. **Route Protection:** `UserProtectedWrapper` and `RiderProtectedWrapper` render `ProtectedGate`, which displays a loading indicator while the profile request runs and redirects unauthenticated visitors to `/user/signin` or `/rider/signin`.
4. **Sign Out:** Clicking **Sign out** calls `logout()`, which sends `POST /users/logout` or `POST /riders/logout` (blacklisting the JWT on the backend) and clears `token`, `raahi_role`, and React state in a `finally` block.

---

## Privacy & Security Practices

- **No Secrets in Client Code or Docs:** Only `VITE_BASE_URL` (the public API base URL) belongs in `Frontend/.env`. Database URIs, `JWT_SECRET`, and private keys stay strictly in `Backend/.env` and are never committed or exposed to the browser.
- **No Plain-Text Passwords Stored:** Passwords exist only in memory during form submission, are never written to `localStorage`, are hashed with bcrypt on the backend, and are excluded from API responses.
- **Role-Scoped Sessions:** `raahi_role` prevents a User session from attempting Rider profile hydration (and vice versa).
- **Explicit CORS & Token Revocation:** Requests use `credentials: "include"` targeting the configured `CLIENT_ORIGIN`, and logging out blacklists the token on the server while wiping local storage.

---

## Setup & Scripts

1. Install dependencies inside `Frontend/`:
   ```bash
   npm install
   ```
2. Configure `Frontend/.env` (pointing to your running backend port):
   ```env
   VITE_BASE_URL=http://localhost:4000
   ```
   *(Restart the Vite server whenever `.env` changes.)*
3. Run development, lint, or production build commands:
   ```bash
   npm run dev      # Start Vite dev server (default: http://localhost:5173)
   npm run lint     # Run ESLint across all frontend source files
   npm run build    # Create optimized production bundle in dist/
   ```
