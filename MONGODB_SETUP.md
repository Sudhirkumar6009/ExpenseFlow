# MongoDB Setup Guide

## Option 1: MongoDB Atlas (Cloud - Recommended for Quick Start)

### Steps:
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a new cluster (Free M0 tier)
4. Click "Connect" on your cluster
5. Choose "Connect your application"
6. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/expense-management?retryWrites=true&w=majority`)
7. Replace `<password>` with your actual password
8. Update `server/.env` file with this connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-management?retryWrites=true&w=majority
   ```

### Whitelist Your IP:
- In Atlas dashboard, go to "Network Access"
- Click "Add IP Address"
- Choose "Allow Access from Anywhere" (0.0.0.0/0) for development

## Option 2: Local MongoDB Installation

### Windows Installation:
1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Run the installer (choose "Complete" installation)
3. Install as Windows Service (checkbox during installation)
4. MongoDB will run automatically on: `mongodb://localhost:27017`
5. No changes needed in `.env` file - already configured for local

### Verify Installation:
```powershell
mongod --version
mongo --version
```

### Start MongoDB Service (if not running):
```powershell
# As Administrator
net start MongoDB
```

## Option 3: Docker MongoDB (If you have Docker)

```powershell
docker run -d -p 27017:27017 --name mongodb -e MONGO_INITDB_DATABASE=expense-management mongo:latest
```

Update `.env`:
```
MONGODB_URI=mongodb://localhost:27017/expense-management
```

## Current Configuration

Your `server/.env` is set to use **Local MongoDB**:
```
MONGODB_URI=mongodb://localhost:27017/expense-management
```

**If you don't want to install MongoDB locally**, use **Option 1 (MongoDB Atlas)** - it's free and works immediately!

## Testing Connection

After setup, run:
```powershell
cd server
npm start
```

You should see: `MongoDB connected successfully`
