# JWT Login + Profile API

A full stack authentication project built with **Node.js, Express.js, MongoDB and JWT**. Users can register, log in and view their profile through a protected API. A simple frontend is included to use the API from the browser.

## Features

- User registration with duplicate email check
- Password hashing using **bcryptjs**
- Login with email and password
- **JSON Web Token (JWT)** generation, valid for 1 hour
- Auth middleware that protects private routes
- Protected profile route that returns the logged-in user (password excluded)
- Logout handled on the client side by deleting the token
- Responsive frontend with register, login and profile screens

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT (jsonwebtoken), bcryptjs |
| Config | dotenv |
| Frontend | HTML, CSS, JavaScript (Fetch API) |
| API testing | Postman |

## Folder Structure

```
jwt-lab/
│-- image/
│-- middleware/
│   └── auth.js
│-- models/
│   └── User.js
│-- public/
│   └── index.html
│-- .env.example
│-- .gitignore
│-- package.json
│-- server.js
```

## API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/register` | Public | Create a new user |
| POST | `/api/login` | Public | Login and receive a JWT token |
| GET | `/api/profile` | Private | Get logged-in user profile |

### Request examples

**Register**
```json
POST /api/register
{
  "name": "Tisha",
  "email": "tisha@example.com",
  "password": "123456"
}
```

**Login**
```json
POST /api/login
{
  "email": "tisha@example.com",
  "password": "123456"
}
```

**Profile** (send the token in the header)
```
GET /api/profile
Authorization: Bearer <your_token>
```

## How It Works

1. The user registers and the password is hashed with bcrypt before it is saved.
2. On login, the entered password is compared with the stored hash.
3. If it matches, the server signs a JWT containing the user id.
4. The client stores the token and sends it in the `Authorization` header.
5. The auth middleware verifies the token and allows access to protected routes.
6. Logout removes the token on the client side, because JWT is stateless.

## Screenshots

### Registration
![Registration](image/registration%20image.png)

### Login
![Login](image/login%20image.png)

### Profile
![Profile](image/image-2.png)

### Logout
![Logout](image/logout%20image.png)

## Getting Started

### Prerequisites

- Node.js installed
- A MongoDB Atlas account (or local MongoDB)

### Installation

```bash
git clone https://github.com/tishamali092007/Nodejs.git
cd Nodejs/jwt-lab
npm install
```

### Environment variables

Create a `.env` file inside the `jwt-lab` folder (see `.env.example`):

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### Run the project

```bash
npm start
```

Open `http://localhost:5000` in your browser.

For development with auto restart:

```bash
npm run dev
```

## Testing with Postman

1. `POST /api/register` to create a user.
2. `POST /api/login` and copy the token from the response.
3. `GET /api/profile` with the header `Authorization: Bearer <token>`.
4. Calling the profile route without a token returns `401 Unauthorized`.

## Author

**Tisha Mali**
BCA Student, Surat, Gujarat

- GitHub: [tishamali092007](https://github.com/tishamali092007)
- LinkedIn: [Tisha Mali](https://www.linkedin.com/in/tisha-mali-18b193387)
