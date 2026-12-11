# Raahi project explanation notes

These notes explain the code that is currently in this repository in simple
English. They cover where the main parts live, what happens when someone signs
up or signs in, how data is checked, and how the frontend talks to the backend.

## 1. What Raahi currently does

Raahi is a ride-hailing project with two kinds of accounts:

- **User**: the passenger account.
- **Rider**: the driver account, which also stores vehicle details.

The current app includes a welcome page, User and Rider sign-up and sign-in
forms, token-based authentication, protected starter dashboards, and sign-out.
The Rider dashboard displays the saved vehicle details.

The screens talk about rides, pickups, and fares, but the code in this
repository does not yet include ride booking, ride matching, live trip tracking,
fare calculation, payments, or a full availability-management feature. The
dashboards are starting pages rather than complete ride-management screens.

## 2. Technology used

### Frontend

- **React** builds the pages and reusable interface components.
- **Vite** runs the development server and builds the frontend.
- **React Router** changes pages based on the URL.
- **Tailwind CSS** supplies most of the page styling.
- The project uses the browser's built-in `fetch` for API requests.

### Backend

- **Node.js and Express** receive and handle HTTP requests.
- **MongoDB and Mongoose** store and validate account records.
- **express-validator** checks incoming registration and login fields.
- **bcryptjs** hashes passwords and checks passwords during sign-in.
- **JSON Web Tokens (JWT)** represent signed-in sessions.
- **cookie-parser** reads the authentication cookie.
- **CORS** allows the frontend's configured origin to make requests.

## 3. Where the code lives

```text
Raahi/
├── README.md
├── PROJECT_NOTES.md
├── Backend/
│   ├── server.js
│   ├── app.js
│   ├── db/db.js
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   └── middlewares/
└── Frontend/
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── pages/
        ├── components/
        ├── context/
        ├── services/
        ├── utils/
        └── assets/
```

### Backend folders and files

- [`Backend/server.js`](./Backend/server.js) creates the HTTP server and starts
  listening. It uses `PORT` from the backend environment, or port `3000` if
  that variable is missing.
- [`Backend/app.js`](./Backend/app.js) configures Express, CORS, body parsing,
  cookies, routes, a health-check URL, and the final error handler.
- [`Backend/db/db.js`](./Backend/db/db.js) connects Mongoose to MongoDB using
  `MONGODB_URI`. If the connection fails, it logs the error and exits the
  process.
- [`Backend/routes/`](./Backend/routes/) defines the URL paths, input checks,
  and authentication middleware used for each endpoint.
- [`Backend/controllers/`](./Backend/controllers/) handles HTTP-specific work:
  reading validated input, choosing response codes, and returning JSON.
- [`Backend/services/`](./Backend/services/) keeps account lookups, password
  hashing, and record creation separate from the HTTP response code.
- [`Backend/models/`](./Backend/models/) defines the MongoDB document shapes
  and model behavior.
- [`Backend/middlewares/auth.middleware.js`](./Backend/middlewares/auth.middleware.js)
  checks the signed-in token and loads the matching account for protected
  routes.

### Frontend folders and files

- [`Frontend/src/main.jsx`](./Frontend/src/main.jsx) starts React and wraps the
  app with the User and Rider contexts and browser routing.
- [`Frontend/src/App.jsx`](./Frontend/src/App.jsx) maps URLs to page components.
- [`Frontend/src/pages/`](./Frontend/src/pages/) contains the welcome page,
  sign-up and sign-in forms, and the two starter dashboards.
- [`Frontend/src/components/`](./Frontend/src/components/) contains shared
  form controls, page layout, and protected-route wrappers.
- [`Frontend/src/context/`](./Frontend/src/context/) holds account state and
  shared sign-in, sign-up, profile-loading, and sign-out actions.
- [`Frontend/src/services/authService.js`](./Frontend/src/services/authService.js)
  defines the User and Rider endpoint calls.
- [`Frontend/src/services/api.js`](./Frontend/src/services/api.js) is the
  shared HTTP request helper.
- [`Frontend/src/utils/authValidation.js`](./Frontend/src/utils/authValidation.js)
  contains reusable client-side form checks and API-error handling.
- [`Frontend/src/assets/`](./Frontend/src/assets/) contains images used by the
  welcome and sign-in/sign-up layouts.

## 4. Pages and URL routes

| URL | Page | What it is for |
| --- | --- | --- |
| `/` | `Home` | Public welcome page; Continue opens User sign-in. |
| `/user/signup` | `UserSignup` | Creates a passenger account. |
| `/user/signin` | `UserSignin` | Signs in a passenger. |
| `/user/home` | `UserHome` | Protected User starter dashboard. |
| `/rider/signup` | `RiderSignup` | Creates a Rider account and saves vehicle details. |
| `/rider/signin` | `RiderSignin` | Signs in a Rider. |
| `/rider/home` | `RiderHome` | Protected Rider starter dashboard with vehicle summary. |

`UserProtectedWrapper` and `RiderProtectedWrapper` use the shared
`ProtectedGate`. The gate waits while a saved session is checked. It displays
a loading indicator during that check, shows the page if an account is
available, and redirects to the matching sign-in page if not.

### Layout and form behavior

The welcome screen uses a portrait background on small screens, switches to a
wider image from the `640px` breakpoint, and becomes a two-column layout from
`1024px`. Sign-up and sign-in pages share `AuthLayout`: it presents a single
column on smaller screens and adds a brand panel beside the form on large
screens. Most styling is written as Tailwind classes, with the Tailwind import
in `Frontend/src/index.css`.

`FormField`, `PasswordField`, and `FormStatusBanner` keep repeated form
elements consistent. The password control has a Show/Hide button. Inputs
connect labels and error text for accessibility, and errors are announced to
screen readers. While a form request is running, its submit button is disabled
and displays a progress label. Editing a field clears that field's old
validation message, and editing any field clears the previous general API
message.

The User dashboard shows the account name and email. The Rider dashboard also
shows the registered vehicle type, colour, capacity, and plate. Both dashboard
pages currently provide a sign-out button; they do not yet provide ride
booking or trip-management actions.

## 5. How a sign-up request travels through the app

The User and Rider flows follow the same general pattern, with Rider sign-up
including extra vehicle fields:

1. A page such as `UserSignup` or `RiderSignup` keeps the form values in React
   state. The inputs are controlled, which means their displayed values come
   from that state.
2. When the form is submitted, the page stops the browser's normal page reload
   and checks the values in the frontend.
3. If the values are invalid, the page shows an error beside the relevant
   field. It does not send an API request.
4. If the values pass, the page builds the JSON shape expected by the backend.
   The password is not trimmed or saved by the frontend.
5. The page calls `signUp()` from the correct context. The shared
   `useRoleAuth` hook calls the appropriate method in `authService.js`.
6. `api.js` builds the URL from `VITE_BASE_URL`, sends JSON using `fetch`, and
   includes credentials. Sign-up and sign-in calls do not attach an old
   `localStorage` token.
7. Express matches the request to a route, runs its validation rules, and then
   calls the controller.
8. The controller checks for an existing email, hashes the password, and asks
   the service to save the account using its Mongoose model.
9. After MongoDB saves the account, the backend creates a JWT and returns JSON.
   The response does not contain the password hash.
10. The frontend stores the returned token and account in its session state,
    then navigates to the matching home page.

The signup request bodies look like this:

**User**

```json
{
  "fullname": {
    "firstname": "Jane",
    "lastname": "Doe"
  },
  "email": "jane@example.com",
  "password": "secret123"
}
```

The User's `lastname` is optional and is left out of the request if the form is
blank.

**Rider**

```json
{
  "fullname": {
    "firstname": "Sam",
    "lastname": "Rider"
  },
  "email": "sam@example.com",
  "password": "secret123",
  "vehicle": {
    "color": "blue",
    "plate": "CA 7ABC123",
    "capacity": 4,
    "vehicleType": "car"
  }
}
```

## 6. How sign-in works

1. The sign-in page checks that the email looks valid and that a password was
   entered.
2. It sends `{ "email": "...", "password": "..." }` to either
   `POST /users/login` or `POST /riders/login`.
3. The backend finds the account by email and explicitly selects its normally
   hidden password hash.
4. The model's `comparePassword()` method uses bcrypt to compare the submitted
   password with that hash. The plain password is never compared as stored
   text.
5. If the account is missing or the password does not match, the backend
   returns `401` with a generic invalid-credentials message.
6. If the credentials match, the backend creates a 24-hour JWT and returns a
   successful JSON response. The login controller also sets a cookie named
   `token`.
7. The frontend saves the returned JWT and account, and the page navigates to
   the matching protected home page.

## 7. Validation: which rules run and where

There are multiple layers of checks. Frontend checks help users correct a form
quickly, but the backend repeats important checks because requests can be sent
without using the website.

### Frontend checks

The functions in `authValidation.js` check email format, required values,
password length when requested, and trimmed text length. The Rider sign-up page
also checks that capacity is a whole number of at least 1 and that the vehicle
type is one of the displayed choices.

| Field | Frontend rule |
| --- | --- |
| Email | Required; simple email-format check after trimming. |
| Password on sign-in | Required. |
| Password on sign-up | Required; at least 6 characters. |
| User first name | Required; at least 3 trimmed characters. |
| User last name | Optional; if entered, at least 3 trimmed characters. |
| Rider first and last names | Both required; at least 3 trimmed characters each. |
| Rider vehicle colour | Required; at least 3 trimmed characters. |
| Rider number plate | Required; at least 5 trimmed characters. It is uppercased before sending. |
| Rider capacity | Required; whole number of at least 1. |
| Rider vehicle type | Must be `car`, `auto`, or `bike`. |

The form pages show backend field errors next to the corresponding input when
possible. `api.js` maps backend paths such as `fullname.firstname` and
`vehicle.plate` to the frontend's form-state keys. A general API message is
shown in the form status banner.

### Backend request checks

The route files use `express-validator`. Failed checks return `400` with an
`errors` array, and the controller does not continue to create or sign in an
account.

- Both sign-up routes require a valid email and a password of at least 6
  characters.
- Both sign-in routes require a valid email and a string password. The
  sign-in route does not apply the sign-up minimum-length rule.
- User sign-up requires a first name of at least 3 characters. A last name is
  optional, but if sent it must have at least 3 characters.
- Rider sign-up requires first and last names of at least 3 characters, a
  vehicle colour of at least 3 characters, a plate of at least 5 characters,
  a positive integer capacity, and a vehicle type from the allowed list.
- Email values are normalized on the routes. Text fields such as names and
  vehicle details are trimmed by their validators.

### Mongoose checks

The models apply additional rules when a record is written. For example, they
require key fields, trim/lowercase email data, enforce unique emails, and
restrict Rider status and vehicle type to allowed values. Mongoose errors are
sent to the central Express error handler.

## 8. What the database stores

### User model

`User` records contain a nested first and optional last name, email, password
hash, and an optional `socketId` field. The model has a unique email index.
Password hashes are excluded from normal queries with `select: false`. The
model can hash a password, compare a password during sign-in, and create a
signed JWT.

### Rider model

`Rider` records contain first and last name, email, password hash, optional
`socketId`, status, vehicle information, and optional latitude/longitude.
Status starts as `unavailable` and can be either `available` or `unavailable`.
The vehicle stores colour, plate, passenger capacity, and type (`car`, `bike`,
or `auto`). The account schema has a unique email index.

The current signup flow saves the required account and vehicle information.
The optional socket and location fields are part of the model, but the current
frontend does not use them.

### Blacklisted token model

`BlacklistToken` stores a token after sign-out. Authentication checks this
collection so a logged-out token is rejected before its JWT expiry. MongoDB's
TTL index is configured to remove a blacklist entry 24 hours after its
`expiresAt` time.

## 9. Backend request path and responsibilities

For example, the frontend calls `POST /riders/register`. Since
`app.js` mounts the Rider router under `/riders`, Express runs the registration
route in `rider.routes.js`. That route checks the request fields and then calls
`registerRider` in `rider.controller.js`. The controller uses
`rider.service.js` and `rider.model.js` to find or save the Rider.

The separation is useful because:

- **Routes** describe URLs and request validation.
- **Controllers** decide how an HTTP request should be handled and what
  response to send.
- **Services** perform account-related work such as database lookups and
  hashing.
- **Models** describe how records are stored and validated.
- **Middleware** runs shared checks, such as authentication, before a
  controller.

`app.js` also parses JSON and URL-encoded bodies, parses cookies, configures
CORS, and mounts the two routers. Unexpected errors passed to `next(error)` go
to its final error handler. In production, that handler returns a general
message for a `500` error rather than exposing the internal error text.

## 10. Authentication, refresh, and sign-out

### JWT and protected requests

The User and Rider models create JWTs containing the account's MongoDB ID. The
token is signed with `JWT_SECRET` and expires after 24 hours.

The frontend `api.js` adds a `Bearer` authorization header from `localStorage`
for protected API requests. The backend authentication middleware accepts a
token from either the `token` cookie or an `Authorization: Bearer ...` header.
If both exist, the middleware uses the cookie first. It checks that the token
is not blacklisted, verifies its signature and expiry, then finds the account
in the correct collection. If those checks pass, the account is attached to
`req.user` or `req.rider` for the controller.

### Browser refresh

The frontend stores the JWT under `token` and the account role under
`raahi_role` in `localStorage`. On startup, `useRoleAuth` only accepts the
stored token if the role matches its context. It then asks the matching
`/profile` endpoint for the current account and puts the returned profile back
into React state. If profile loading fails, the hook clears that role's local
session. The protected route waits for this check before deciding whether to
show the dashboard.

There is one shared token and role key in browser storage, so this setup keeps
one active account role at a time. Signing in as the other role replaces that
stored role's session.

### Sign-out

The dashboard calls its context's `logout()` action. The frontend sends the
matching `POST /users/logout` or `POST /riders/logout` request. The backend
authenticates it and stores the token in the blacklist collection, then clears
the `token` cookie. The frontend clears local session state in a `finally`
block even if the request fails.

## 11. API endpoints in the current code

| Method and path | Purpose | Needs authentication |
| --- | --- | --- |
| `POST /users/register` | Create a User account. | No |
| `POST /users/login` | Sign in a User. | No |
| `GET /users/profile` | Return the signed-in User profile. | Yes |
| `POST /users/logout` | Blacklist the User token and clear the cookie. | Yes |
| `POST /riders/register` | Create a Rider account and vehicle record. | No |
| `POST /riders/login` | Sign in a Rider. | No |
| `GET /riders/profile` | Return the signed-in Rider profile. | Yes |
| `POST /riders/logout` | Blacklist the Rider token and clear the cookie. | Yes |
| `GET /` | Return a simple API-running message. | No |

The exact request and response examples are in
[`Backend/README.md`](./Backend/README.md).

## 12. Errors and status codes

- **400 Bad Request**: request fields failed backend validation. The response
  contains an `errors` array for field-specific messages.
- **401 Unauthorized**: the credentials are wrong, or a protected request has
  no valid token.
- **409 Conflict**: an account already uses that email. The database's unique
  index also catches a duplicate created by simultaneous requests.
- **500 Internal Server Error**: an unexpected backend problem occurred.

On the frontend, `api.js` turns non-success responses into an `ApiError` with
the HTTP status, message, and mapped field errors. If the server cannot be
reached, it shows a connection message. Form pages use the error helper to
display those problems to the user.

## 13. Running the project locally

The frontend and backend are separate Node projects, so install and run each
from its own folder.

1. Configure the backend environment with `MONGODB_URI`, `JWT_SECRET`,
   `CLIENT_ORIGIN`, and optionally `PORT`. Keep private values in the backend
   environment, not in frontend code.
2. Set `CLIENT_ORIGIN` to the actual frontend origin. Vite normally serves on
   `http://localhost:5173`; the backend's fallback origin is
   `http://localhost:3000`, so the fallback may not match your running
   frontend.
3. Configure `Frontend/.env` with the backend URL:

   ```env
   VITE_BASE_URL=http://localhost:3000
   ```

4. In a terminal, install and start the backend:

   ```powershell
   cd Backend
   npm install
   npm start
   ```

5. In another terminal, install and start the frontend:

   ```powershell
   cd Frontend
   npm install
   npm run dev
   ```

If `VITE_BASE_URL` is missing, the frontend API helper reports that it is not
configured. Restart Vite after changing the frontend environment file.

## 14. A useful reading order

To follow one request through the code, read these files in order:

1. `Frontend/src/pages/UserSignup.jsx` or `RiderSignup.jsx` — form state,
   validation, and request payload.
2. `Frontend/src/context/UserContext.jsx` or `RiderContext.jsx` — the role's
   public auth actions.
3. `Frontend/src/context/useRoleAuth.js` — shared session logic.
4. `Frontend/src/services/authService.js` and `api.js` — endpoint and HTTP
   request.
5. `Backend/routes/user.routes.js` or `rider.routes.js` — route validation.
6. The matching file in `Backend/controllers/` — registration/login behavior
   and response.
7. The matching file in `Backend/services/` — lookup, hashing, and creation.
8. The matching file in `Backend/models/` — database shape and model methods.

