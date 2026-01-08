# Todo Application

A full-stack todo application built with React and Node.js.

## Features

- ✅ Add new todos
- ✅ Mark todos as completed
- ✅ Delete todos
- ✅ Persistent storage (in-memory)
- ✅ Modern, responsive UI

## Tech Stack

**Frontend:**

- React 18
- CSS3 with modern styling

**Backend:**

- Node.js
- Express.js
- CORS enabled
- RESTful API

## Project Structure

```
DockerDeploy/
├── backend/
│   ├── routes/
│   │   └── todos.js       # API routes
│   ├── server.js          # Express server
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── AddTodo.js
    │   │   ├── AddTodo.css
    │   │   ├── TodoItem.js
    │   │   ├── TodoItem.css
    │   │   ├── TodoList.js
    │   │   └── TodoList.css
    │   ├── App.js
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## Installation

### Backend Setup

```bash
cd backend
npm install
npm start
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm start
```

The React app will run on `http://localhost:3000`

## API Endpoints

- `GET /api/todos` - Get all todos
- `GET /api/todos/:id` - Get a single todo
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `DELETE /api/todos/:id` - Delete a todo

## Usage

1. Start the backend server first
2. Start the frontend development server
3. Open your browser to `http://localhost:3000`
4. Add todos using the input field
5. Click the checkbox to mark todos as complete
6. Click the trash icon to delete todos

## Development

The frontend is configured with a proxy to the backend, so API calls will automatically be forwarded to `http://localhost:5000`.

For development with auto-reload:

- Backend: `npm run dev` (requires nodemon)
- Frontend: `npm start`

## Future Enhancements

- Add database integration (MongoDB/PostgreSQL)
- User authentication
- Todo categories/tags
- Due dates and reminders
- Search and filter functionality
- Docker containerization
