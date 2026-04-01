# NestUp Work Management System

A full-stack web application designed to handle complex task dependencies, member assignments, and automated process tracking. Built as a technical demonstration for the NestUp engineering team.

## 🚀 Tech Stack

* **Backend:** Python, Django, Django REST Framework (DRF)
* **Frontend:** React, Vite, Tailwind CSS v4, React Router
* **Visualization:** React Flow (for interactive DAG rendering)
* **Database:** SQLite (Default Django)

## 🧠 Core Algorithmic Logic

This project implements a custom dependency engine to handle partial and full task blocking.

### 1. Circular Dependency Prevention (Directed Acyclic Graph)
To prevent infinite loops (e.g., Task A blocks B, B blocks C, C blocks A), the system evaluates every new dependency before insertion.
* **Implementation:** Located in `backend/tracker/utils.py`.
* **Method:** Uses a **Depth-First Search (DFS)** algorithm. When a user attempts to link a Predecessor to a Successor, the algorithm traverses all existing downstream dependencies of the Successor. If it encounters the Predecessor during this traversal, a cycle is detected, and the API rejects the request with a `400 Bad Request`.

### 2. Cascading Unblock Mechanism
Tasks dynamically update their status based on the real-time progress of their predecessors.
* **Implementation:** Overridden `update` method in `WorkItemViewSet` (`backend/tracker/views.py`).
* **Method:** When a member updates their task's progress:
  1. The system fetches all immediate downstream (blocked) tasks.
  2. It checks if the current progress meets or exceeds the specific `threshold` required by the dependency link.
  3. **Multi-Blocker Check:** Before unblocking a downstream task, the system verifies that *no other* pending dependencies are still restricting it. If all conditions are met, the downstream task status cascades from `blocked` to `in-progress`.

## 🛡️ Edge Cases Handled

* **The 0% Threshold Fallacy:** If a dependency threshold is set to 0%, the downstream task is instantly unblocked before the predecessor begins. This logically breaks the definition of a dependency. 
  * *Solution:* Handled at the database level using Django's `clean()` method to raise a `ValidationError` if a threshold is ≤ 0 or > 100, ensuring data integrity. Full dependencies are strictly validated to require a 100% threshold.
* **Overriding Blocked Status:** Members cannot manually slide the progress bar of a task that is currently `blocked`. The UI disables the input, forcing the process flow to be respected.

## ⚙️ Local Setup Instructions

### Backend (Django)
1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the environment: `source venv/Scripts/activate` (Windows)
4. Install requirements: `pip install django djangorestframework django-cors-headers`
5. Run migrations: `python manage.py makemigrations` and `python manage.py migrate`
6. Start the server: `python manage.py runserver`

### Frontend (React/Vite)
1. Open a new terminal and navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Install visualization/routing tools: `npm install react-router-dom axios lucide-react reactflow`
4. Start the development server: `npm run dev`

## 📊 Dashboard Views

* **Admin Route (`/admin`):** Provides a high-level overview of total tasks, active bottlenecks, and an interactive, drag-and-drop process flow diagram mapped directly from the database schema.
* **Member Route (`/member`):** A focused workspace where users can update progress on assigned tasks and view immediate downstream impacts.