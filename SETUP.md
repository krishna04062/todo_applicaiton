# Setup Instructions

## Step 1: Start Docker Desktop

Make sure Docker Desktop is running before proceeding.

## Step 2: Start PostgreSQL Database

### Option A: Using Docker Compose (Recommended)

```bash
cd c:\Users\V-Krishna.Deshmukh\Downloads\DockerDeploy
docker-compose up -d postgres
```

Wait for the database to be healthy (about 10-15 seconds):

```bash
docker-compose ps
```

### Option B: Using Docker Run

```bash
docker run -d \
  --name todo-postgres \
  -e POSTGRES_USER=todouser \
  -e POSTGRES_PASSWORD=todopass \
  -e POSTGRES_DB=tododb \
  -p 5432:5432 \
  -v "%CD%\backend\db\init.sql:/docker-entrypoint-initdb.d/init.sql" \
  postgres:15-alpine
```

## Step 3: Start Backend Server

```bash
cd c:\Users\V-Krishna.Deshmukh\Downloads\DockerDeploy\backend
npm start
```

Backend will run on: http://localhost:5000

## Step 4: Start Frontend Server

```bash
cd c:\Users\V-Krishna.Deshmukh\Downloads\DockerDeploy\frontend
npm start
```

Frontend will run on: http://localhost:3000

## Step 5: Test the Application

Open your browser and go to: http://localhost:3000

## Running Everything with Docker Compose

Once Docker Desktop is running:

```bash
cd c:\Users\V-Krishna.Deshmukh\Downloads\DockerDeploy
docker-compose up --build
```

This will start:

- PostgreSQL database on port 5432
- Backend API on port 5000
- Frontend on port 3000

## Useful Commands

### Check running containers:

```bash
docker-compose ps
```

### View logs:

```bash
docker-compose logs -f
docker-compose logs -f postgres
docker-compose logs -f backend
```

### Stop all services:

```bash
docker-compose down
```

### Reset database (remove all data):

```bash
docker-compose down -v
docker-compose up -d
```

### Access PostgreSQL CLI:

```bash
docker-compose exec postgres psql -U todouser -d tododb
```

### Run SQL queries:

```bash
# List all todos
docker-compose exec postgres psql -U todouser -d tododb -c "SELECT * FROM todos;"

# Insert a todo
docker-compose exec postgres psql -U todouser -d tododb -c "INSERT INTO todos (text) VALUES ('Test todo');"
```

## Troubleshooting

### Docker Desktop not running

- Start Docker Desktop from Windows Start Menu
- Wait for it to fully start (whale icon in system tray should be stable)

### Port already in use

If you get "port already in use" error, stop the conflicting service:

```bash
# For PowerShell - Stop Node processes
Stop-Process -Name node -Force

# For PostgreSQL on port 5432
docker ps  # Find container ID
docker stop <container-id>
```

### Database connection error

1. Check if PostgreSQL container is running:

   ```bash
   docker ps
   ```

2. Check PostgreSQL logs:

   ```bash
   docker-compose logs postgres
   ```

3. Verify connection settings in backend\.env file

### Frontend can't connect to backend

1. Make sure backend is running on port 5000
2. Check proxy setting in frontend\package.json
3. Clear browser cache and reload
