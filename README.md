# Regal Dining

## Install

Requirements: Node.js 18+ and MongoDB. On first run, create the backend environment file:

```powershell
Copy-Item .\stitch_app_screenshot_recreation\backend\.env.example .\stitch_app_screenshot_recreation\backend\.env
```

Set `MONGODB_URI` and a strong `JWT_SECRET` in that file. For a local database, also set
`MONGOD_PATH` to your `mongod` program: the app then starts it by itself and keeps the data in
`.mongodb-data`. `npm run db:stop` stops it. Then run these commands from this directory:

```powershell
npm install
npm run seed
npm run dev
```

Open **http://localhost:5000/**.

The menu opens without a QR code. Each table's QR code is a link that also tells the restaurant
which table the customer is at. To print the link for each table:

```powershell
npm run qr-links
```

Demo login:

- Email: `owner@test.com`
- Password: `Test@1234`

## Deployment

The backend requires `MONGODB_URI` and `JWT_SECRET` to be set in your hosting
provider's environment-variable settings. Use a reachable MongoDB deployment
such as MongoDB Atlas; do not commit database credentials to this repository.
For Vercel, add both variables under **Project Settings → Environment Variables**
for each environment you deploy, then redeploy. Set `FRONTEND_ORIGIN` as well
if the frontend is hosted on a different origin.
