# Monu Motor Cycle Service Center — MERN website + inventory

## Setup (PowerShell)
```
cd monu-motor-cycle ; npm run install:all
Copy-Item server\.env.example server\.env   # then edit JWT_SECRET and ADMIN_PASS
npm run seed
npm run dev
```
Website: http://localhost:5173  |  Owner login: http://localhost:5173/admin

## Production
```
npm run build ; npm start
```
Express serves client/dist and the API from one port. Use MongoDB Atlas in MONGO_URI.

## Edit shop details
client/src/config.js (address, hours, phone).
