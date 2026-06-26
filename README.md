# RoboSim Scene Manager

A full-stack web application for creating, editing, and managing 3D simulation scenes with robotics objects.

---

## 📌 Table of Contents

- Architecture
- Setup Instructions
- API Overview
- Design Decisions
- Known Limitations
- Future Improvements

---

## 🏗️ Architecture

This project follows a classic full-stack separation:

### Backend
- FastAPI (Python)
- SQLAlchemy ORM
- Pydantic schemas
- REST API
- SQLite (dev) / PostgreSQL (optional)

### Frontend
- React (Vite)
- React Router
- Axios
- 3D rendering (Three.js / React Three Fiber if used)

### Database
- Relational structure:
  - Scene
  - SceneObject
  - History

---

## 🚀 Setup Instructions

### 1. Clone the project
```bash
git clone https://github.com/Chouaibmoumnii/Technical-Assignment---RoboSim-Scene-Manager.git
cd robosim-scene-manager
```
### 2. Backend setup
 ```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

pip install -r requirements.txt

uvicorn main:app --reload
```


#### Backend runs on:

http://localhost:8000

### 3. Frontend setup
 ```bash

cd frontend-v1
npm install
npm run dev
```

#### Frontend runs on:

http://localhost:3000

## 📡 API Overview

| Method | Endpoint     | Description       |
| ------ | ------------ | ----------------- |
| GET    | /scenes      | Get all scenes    |
| GET    | /scenes/{id} | Get scene details |
| POST   | /scenes      | Create scene      |
| PUT    | /scenes/{id} | Update scene      |
| DELETE | /scenes/{id} | Delete scene      |


Objects

| Method | Endpoint                         |
| ------ | -------------------------------- |
| POST   | /scenes/{id}/objects             |
| PUT    | /scenes/{id}/objects/{object_id} |
| DELETE | /scenes/{id}/objects/{object_id} |


## 🧠 Design Decisions
1. FastAPI for backend
- Chosen for:
  - High performance
  - Built-in validation with Pydantic
  - Automatic OpenAPI documentation

2. React (Vite)
  - Fast development server
  - Lightweight build system
  - Easy integration with REST APIs

3. Separation of Scene & Objects
- Scenes are independent containers, while objects:
  - belong to a scene
  - are tracked individually
  - support history logging


4. History tracking
- Each object modification is logged for:
  - debugging
  - potential undo feature in future

## ⚠️ Known Limitations

- No authentication system yet
- No real-time updates (WebSockets not implemented)
- No pagination for scenes
- No database migration system (Alembic not used)
- Basic error handling on frontend
- No test coverage yet

## 🚀 Future Improvements

If I had more time, I would implement:

Backend

- Authentication (JWT)
- WebSocket real-time updates
- Database migrations (Alembic)
- Full test coverage (pytest + fixtures)



Frontend

- Scene export/import (JSON)
- Undo/redo system
- Better 3D object manipulation UI
- Unit + integration tests (Vitest)

DevOps

- GitHub Actions CI/CD pipeline
- Docker full deployment
- Environment separation (dev/staging/prod)


