# TaskFlow — Task Management Workspace

A modern Vue 3 + TypeScript task management interface built from the original TASK-MANAGER-DevOps starter.

## Current interface features
- Login screen demo (accepts any non-empty email and password; not connected to real backend authentication yet)
- Dashboard task statistics and completion visualization
- Create tasks with project, status, priority and due-date text
- Mark tasks through Todo → In Progress → Completed
- Search and filter tasks
- Delete tasks
- Calendar-like upcoming tasks list and project overview sections
- Local browser persistence using localStorage
- Responsive layout for desktop and mobile

## Run frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL printed by the terminal.

## Current limitations
- Login is a demo frontend gate only. It does not authenticate against the Express API.
- Task data is stored in the current browser's localStorage, not MongoDB.
- Calendar and Settings are presentation sections; no real calendar integration or profile settings yet.
- Backend API integration, real authentication, authorization, and production deployment still need implementation.

## Security
The project archive had an AWS private-key file (`AWS.pem`). It has been excluded from this updated project. If that key was used or shared, revoke/rotate it through AWS and avoid committing private keys or `.env` credentials.
