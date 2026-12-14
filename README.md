# Regal Dining

## Install

Requirements: Node.js 18+ and MongoDB. On first run, create the backend environment file:

```powershell
Copy-Item .\stitch_app_screenshot_recreation\backend\.env.example .\stitch_app_screenshot_recreation\backend\.env
```

Set `MONGODB_URI` and a strong `JWT_SECRET` in that file. Then run these commands from this directory:

```powershell
npm install
npm run seed
npm run dev
```

Open **http://localhost:5000/**.

Demo login:

- Email: `owner@test.com`
- Password: `Test@1234`
