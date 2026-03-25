# Node.js (Express) Deployment Guide

This guide details how to run your new Express backend and SQLite database, and how you could deploy it.

## 1. Running Locally
Since the PHP API was replaced with Node.js, running the project locally is incredibly fast and simple!

1. Open a terminal in the `Doctor Search Website` folder.
2. Install the required Node packages (if you haven't already):
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   node server.js
   ```
4. The server will start on `http://localhost:3000`.
   - The SQLite database (`docsearch.db`) will be automatically created and populated with dummy data on the first run.
   - You can access the fully functioning frontend by visiting [http://localhost:3000](http://localhost:3000) in your browser.

## 2. Deploying on a Web Server
To deploy a Node.js application, standard free PHP hosts (like 000webhost) will not work because they only execute PHP.
Instead, use **Render**, **Railway**, or **Heroku**:

### Deploying to Render.com (Free)
1. **Push your code to GitHub**: Create a repository and push this entire folder.
2. **Create a Render Account**: Go to [render.com](https://render.com) and sign in with GitHub.
3. **Create a New Web Service**:
   - Select your GitHub repository.
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. **Deploy**: Render will automatically build and start your application. It will give you a public URL (e.g., `https://docsearch-app.onrender.com`).
   - *(Note: Render's free tier spins down after inactivity, so the first request might take 30-50 seconds to wake up).*
   - *(Note about SQLite on Render: Render's free tier uses ephemeral storage, meaning your database will reset automatically after every restart. For permanent data, you would migrate the SQLite connection to a hosted PostgreSQL/MySQL database).*
