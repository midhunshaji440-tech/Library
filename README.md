# Personal Book Library

A simple MERN book library with signup/login, JWT sessions, bcrypt password hashing, and two roles.

## Run locally

1. Install Node.js 20+ and MongoDB, or create a MongoDB Atlas database.
2. Copy `server/.env.example` to `server/.env`. Set `MONGODB_URI` and replace `JWT_SECRET` with a long random value.
3. From this project folder, run `npm install` and then `npm run dev`.
4. Open the Vite address shown in the terminal, usually `http://localhost:5173`. The frontend forwards `/api` requests to the Express API on port 5000.
5. Create a regular account through Signup. To make an admin, change that user's `role` to `admin` in MongoDB. Signup never grants admin access.

## Access rules

- Users can add, list, edit, and delete only their own books.
- Admins can list all books and have read-only access.
- The API checks both authentication and ownership/role; frontend route protection is for navigation and display.

## Deploy

- Create a MongoDB Atlas cluster, database user, and allow the backend host in Atlas Network Access.
- Deploy the `server` workspace as a Node service with `MONGODB_URI`, a secure `JWT_SECRET`, `NODE_ENV=production`, and `CLIENT_URL` set to your frontend origin. It listens on the platform `PORT`.
- Deploy the `frontend` workspace as a static site. Set `VITE_API_URL` to the API origin plus `/api`. Build with `npm run build --workspace frontend` and publish `frontend/dist`.

For local frontend configuration, copy `frontend/.env.example` to `frontend/.env`. For Vercel, set `VITE_API_URL` in Project Settings → Environment Variables to your deployed backend URL ending in `/api`, then redeploy. Do not put MongoDB credentials or JWT secrets in the frontend; browser-visible `VITE_` variables must contain only public configuration.

Deployment requires your Atlas and hosting accounts; this repository contains the configuration and instructions but has not been published to a hosting provider.
