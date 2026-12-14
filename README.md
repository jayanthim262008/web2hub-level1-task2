# TaskFlow — Smart Productivity & Task Manager

Full-stack task management web application built for **Web2Hub Internship — Level 1, Task 2**.

## Features
- Create, view, search, filter (All / Pending / Completed), update, and delete tasks
- Priority and category tagging with persistent backend storage
- Dark / Light theme support and responsive UI

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API)
- **Backend:** Node.js, Express.js, CORS

## API Endpoints
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/tasks` | Retrieve all tasks |
| `POST` | `/api/tasks` | Create a new task |
| `PUT` | `/api/tasks/:id` | Update a task or toggle completion |
| `DELETE` | `/api/tasks/:id` | Delete a task |

## How to Run Locally
1. Install dependencies:
   ```bash
   npm install
