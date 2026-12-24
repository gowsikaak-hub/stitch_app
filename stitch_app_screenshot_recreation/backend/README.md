# Regal Dining backend

## Setup and run

From the project root:

```powershell
cd backend
Copy-Item .env.example .env
# Edit .env with your MongoDB URL and a strong JWT_SECRET
npm install
npm run seed
npm run dev
```

The website and API are served together at `http://localhost:5000/`. MongoDB must be running locally or `MONGODB_URI` must point to a MongoDB deployment.

Demo login: `owner@test.com` / `Test@1234`.

## API

- `POST /api/auth/register` - create an owner and restaurant
- `POST /api/auth/login` - authenticate with email and password
- `GET /api/auth/me` - current owner and restaurant (`Authorization: Bearer <token>`)
- `PATCH /api/auth/me` - update owner name or email
- `GET /api/restaurants/me` - retrieve the owner restaurant
- `PUT /api/restaurants/me` - update restaurant details
- `GET /api/dishes` - list the owner's dishes
- `POST /api/dishes` - add a dish
- `GET /api/dishes/:id` - view one dish
- `PUT /api/dishes/:id` - edit a dish
- `DELETE /api/dishes/:id` - delete a dish
- `GET /api/admin/overview` and `PATCH /api/setup/:id` - administrators only; grant access with `npm run make-admin -- someone@example.com`
- `GET /api/dashboard` - load restaurant, dishes, and live menu metrics

All dish and restaurant endpoints require a bearer token. JSON bodies are validated and passwords are hashed with bcrypt.
