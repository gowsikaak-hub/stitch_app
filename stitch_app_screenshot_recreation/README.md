# Regal Dining

Regal Dining is a restaurant menu and owner-portal demo. The Express API serves the static frontend and stores owners, restaurants, and menu data in MongoDB.

## Install

Requirements: Node.js 18+, npm, and MongoDB.

From the project directory:

```powershell
cd backend
Copy-Item .env.example .env
```

Set `MONGODB_URI` and a strong `JWT_SECRET` in `backend/.env`, then install and seed:

```powershell
npm install
npm run seed
```

## Run

From the `backend` directory:

```powershell
npm run dev
```

Open the website at **http://localhost:5000/**.

## Demo login

- Email: `owner@test.com`
- Password: `Test@1234`

The seed command creates the demo owner, Regal Dining restaurant, sample menu, songs, and engagement data. It is safe to run again.
