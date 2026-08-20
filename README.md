# Library Book Management System

## Project Name
Library Book Management System (ITUE301 Exam)

## Frontend Setup and Run Command
1. `cd frontend`
2. `npm install`
3. `npm run dev`

The frontend will run on `http://localhost:5173`.

## Backend Setup and Run Command
1. `cd backend`
2. `npm install`
3. `npm start` (or `node server.js`)

The backend will run on `http://localhost:5000`.

## MongoDB Setup
This project uses MongoDB Atlas. The database connection is managed via Mongoose.

## Required Environment Variables
Create a `.env` file in the root directory (or in the backend depending on where you run it, we'll put it in root as per typical setup but backend is fine too. Wait, instructions say "Commit an .env.example file. Do not commit .env". Let's assume it's in the root or backend. The backend needs it. I'll put it in root for the repo structure)
Wait, usually it's in the backend. 
Let's just say "Create a `.env` file with the following variables (refer to `.env.example`):"
- `MONGO_URI`: Your MongoDB connection string.
- `PORT`: Server port (optional, defaults to 5000).
