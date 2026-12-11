# Backend API

## Register a rider

Creates a rider account and returns an authentication token.

- **Endpoint:** `POST /riders/register`
- **Content-Type:** `application/json`
- **Authentication:** Not required

### Request body

Send a JSON object with the following shape:

```json
{
  "fullname": {
    "firstname": "Jane",
    "lastname": "Doe"
  },
  "email": "jane@example.com",
  "password": "secret123",
  "vehicle": {
    "color": "blue",
    "plate": "ABC123",
    "capacity": 4,
    "vehicleType": "car"
  }
}
```

| Field | Required | Requirements |
| --- | --- | --- |
| `fullname.firstname` | Yes | String; at least 3 characters |
| `fullname.lastname` | Yes | String; at least 3 characters |
| `email` | Yes | Must be a valid email address |
| `password` | Yes | String; at least 6 characters |
| `vehicle.color` | Yes | String; at least 3 characters |
| `vehicle.plate` | Yes | String; at least 5 characters |
| `vehicle.capacity` | Yes | Positive integer |
| `vehicle.vehicleType` | Yes | One of `car`, `bike`, or `auto` |

The email is normalized, and the password is hashed before it is stored.

### Responses

#### `201 Created`

The rider was created. The response includes a message, the rider (without the
password), and an authentication token valid for 24 hours.

```json
{
  "message": "Rider registered successfully",
  "rider": {
    "_id": "<rider-id>",
    "fullname": {
      "firstname": "Jane",
      "lastname": "Doe"
    },
    "email": "jane@example.com",
    "status": "unavailable",
    "vehicle": {
      "color": "blue",
      "plate": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    }
  },
  "token": "<authentication-token>"
}
```

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors`
array with validation details.

```json
{
  "errors": [
    {
      "type": "field",
      "msg": "Password must be at least 6 characters long",
      "path": "password",
      "location": "body"
    }
  ]
}
```

#### `409 Conflict`

An account already uses this email address. A duplicate created by simultaneous
requests receives the same response.

```json
{
  "message": "A rider with this email already exists"
}
```

Unexpected database or server errors are handled by the application's Express
error handling.

## Log in a rider

Authenticates an existing rider and returns an authentication token.

- **Endpoint:** `POST /riders/login`
- **Content-Type:** `application/json`
- **Authentication:** Not required

### Request body

Send a JSON object with the following shape:

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

| Field | Required | Requirements |
| --- | --- | --- |
| `email` | Yes | Must be a valid email address |
| `password` | Yes | String |

The email is normalized before it is looked up.

### Responses

#### `200 OK`

The credentials are valid. The response includes a success message and an
authentication token valid for 24 hours. A `token` cookie is also set.

```json
{
  "message": "Login successful",
  "rider": {
    "_id": "<rider-id>",
    "fullname": {
      "firstname": "Jane",
      "lastname": "Doe"
    },
    "email": "jane@example.com",
    "status": "unavailable",
    "vehicle": {
      "color": "blue",
      "plate": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    }
  },
  "token": "<authentication-token>"
}
```

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors`
array with validation details.

```json
{
  "errors": [
    {
      "type": "field",
      "msg": "Please provide a valid email address",
      "path": "email",
      "location": "body"
    }
  ]
}
```

#### `401 Unauthorized`

The email address was not found or the password did not match.

```json
{
  "message": "Invalid email or password"
}
```

## Get the current rider's profile

Returns the profile associated with the authenticated rider token.

- **Endpoint:** `GET /riders/profile`
- **Authentication:** Required
- **Request body:** None

Authenticate using either the `token` cookie (set during rider login) or an
`Authorization` header with a Bearer token:

```http
Authorization: Bearer <authentication-token>
```

If both are provided, the `token` cookie is used.

### Responses

#### `200 OK`

The response contains a success message and the authenticated rider. The
password is not included.

```json
{
  "message": "Rider profile fetched successfully",
  "rider": {
    "_id": "<rider-id>",
    "fullname": {
      "firstname": "Jane",
      "lastname": "Doe"
    },
    "email": "jane@example.com",
    "status": "unavailable",
    "vehicle": {
      "color": "blue",
      "plate": "ABC123",
      "capacity": 4,
      "vehicleType": "car"
    }
  }
}
```

#### `401 Unauthorized`

The token is missing, invalid, expired, or has been blacklisted.

```json
{
  "message": "Invalid token, authorization denied"
}
```

The message varies depending on the cause. A missing token returns
`"No token provided, authorization denied"`, and a blacklisted token returns
`"Token is blacklisted, authorization denied"`.

## Log out a rider

Blacklists the authenticated rider token and clears the `token` cookie.

- **Endpoint:** `POST /riders/logout`
- **Authentication:** Required
- **Request body:** None

Use the same cookie or Bearer-token authentication described for
[`GET /riders/profile`](#get-the-current-riders-profile). The token is no longer
accepted after logout.

### Responses

#### `200 OK`

```json
{
  "message": "Logout successful"
}
```

#### `401 Unauthorized`

The token is missing, invalid, or has been blacklisted. The response message
depends on the cause; see the profile endpoint's `401 Unauthorized` response.

## Register a user

Creates a user account and returns an authentication token.

- **Endpoint:** `POST /users/register`
- **Content-Type:** `application/json`
- **Authentication:** Not required

### Request body

Send a JSON object with the following shape:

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

| Field | Required | Requirements |
| --- | --- | --- |
| `fullname.firstname` | Yes | At least 3 characters |
| `fullname.lastname` | No | If provided, at least 3 characters |
| `email` | Yes | Must be a valid email address |
| `password` | Yes | At least 6 characters |

The password is hashed before it is stored.

### Responses

#### `201 Created`

The account was created. The response includes a message, the created user, and an authentication token.

```json
{
  "message": "User registered successfully",
  "user": {},
  "token": "<authentication-token>"
}
```

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors` array with validation details.

```json
{
  "errors": [
    {
      "type": "field",
      "msg": "Firstname must be at least 3 characters long",
      "path": "fullname.firstname",
      "location": "body"
    }
  ]
}
```

#### `409 Conflict`

An account already uses this email address. A duplicate created by simultaneous
requests receives the same response.

```json
{
  "message": "A user with this email already exists"
}
```

Unexpected database or server errors are not converted into a registration-specific response by this endpoint and are handled by the application's Express error handling.

## Log in a user

Authenticates an existing user and returns an authentication token.

- **Endpoint:** `POST /users/login`
- **Content-Type:** `application/json`
- **Authentication:** Not required

### Request body

Send a JSON object with the following shape:

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

| Field | Required | Requirements |
| --- | --- | --- |
| `email` | Yes | Must be a valid email address |
| `password` | Yes | Must be a string |

### Responses

#### `200 OK`

The credentials are valid. The response includes a message, the user, and an authentication token.

```json
{
  "message": "Login successful",
  "user": {},
  "token": "<authentication-token>"
}
```

#### `400 Bad Request`

One or more request fields failed validation. The response contains an `errors` array with validation details, as shown in the registration endpoint's `400 Bad Request` example.

#### `401 Unauthorized`

The email address was not found or the password did not match.

```json
{
  "message": "Invalid email or password"
}
```

## Get the current user's profile

Returns the profile associated with the authenticated token.

- **Endpoint:** `GET /users/profile`
- **Authentication:** Required
- **Request body:** None

Authenticate using either the `token` cookie (set during login) or an
`Authorization` header with a Bearer token:

```http
Authorization: Bearer <authentication-token>
```

If both are provided, the `token` cookie is used.

### Responses

#### `200 OK`

The response contains a success message and the authenticated user. The
password is not included.

```json
{
  "message": "User profile retrieved successfully",
  "user": {
    "_id": "<user-id>",
    "fullname": {
      "firstname": "Jane",
      "lastname": "Doe"
    },
    "email": "jane@example.com"
  }
}
```

#### `401 Unauthorized`

The token is missing, invalid, or has been blacklisted.

```json
{
  "message": "Invalid token, authorization denied"
}
```

The message varies depending on the cause. For example, a missing token
returns `"No token provided, authorization denied"`, and a blacklisted token
returns `"Token is blacklisted, authorization denied"`.

## Log out

Blacklists the authenticated token and clears the `token` cookie.

- **Endpoint:** `POST /users/logout`
- **Authentication:** Required
- **Request body:** None

Use the same cookie or Bearer-token authentication described for
[`GET /users/profile`](#get-the-current-users-profile). The token is no longer
accepted after logout.

### Responses

#### `200 OK`

```json
{
  "message": "Logout successful"
}
```

#### `401 Unauthorized`

The token is missing, invalid, or has been blacklisted. The response message
depends on the cause; see the profile endpoint's `401 Unauthorized` response.
