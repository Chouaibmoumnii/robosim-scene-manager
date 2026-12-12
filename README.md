<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg">
  <img alt="RoboSim Scene Manager — build, edit and version 3D scenes for robotics simulation" src="docs/assets/banner-light.svg" width="100%">
</picture>

<p align="center">
  <a href="#overview">Overview</a> ·
  <a href="#features">Features</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#getting-started">Getting started</a> ·
  <a href="#api">API</a> ·
  <a href="#testing">Testing</a> ·
  <a href="#roadmap">Roadmap</a>
</p>

<p align="center">
  <a href="https://github.com/Chouaibmoumnii/robosim-scene-manager/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Chouaibmoumnii/robosim-scene-manager/actions/workflows/ci.yml/badge.svg"></a>
</p>

## Overview

RoboSim Scene Manager is a full-stack application for composing 3D scenes used in robotics simulation. You create a scene, drop robots, shelves, conveyors and obstacles into a live 3D viewport, adjust their position and rotation, and every change is recorded in the scene's history. Scenes can be exported to JSON and imported back.

It was built as a take-home technical assignment: a FastAPI + SQLAlchemy backend and a React + React Three Fiber frontend, wired together with Docker Compose.

<img alt="3D scene editor showing robots, conveyors, shelves and obstacles on a grid" src="docs/assets/scene-editor.png" width="100%">

<details>
<summary><b>Scene list</b></summary>
<br>
<img alt="Scene list with create, import, export, edit and delete actions" src="docs/assets/scene-list.png" width="100%">
</details>

## Features

- **Scenes** — create, rename, describe and delete scenes.
- **3D editing** — add six object types (robot, box, shelf, conveyor, obstacle, sphere), select them in the viewport and edit position and rotation per axis.
- **History** — every create, update and delete is logged against the scene.
- **Import / export** — versioned JSON format to move scenes between environments.
- **Error boundary** — the UI recovers from rendering errors instead of going blank.

## Stack

| Layer | Technology |
|---|---|
| API | Python 3.11, FastAPI, Pydantic v2 |
| Persistence | SQLAlchemy 2, SQLite (configurable through `DATABASE_URL`) |
| Frontend | React 19, React Router 7, Vite |
| 3D | Three.js, React Three Fiber, Drei |
| Tooling | Docker Compose, pytest, oxlint, GitHub Actions |

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["React app<br/>SceneList · SceneEditor"]
    V["SceneViewer<br/>React Three Fiber"]
    UI --> V
  end
  UI -- "REST / JSON" --> API["FastAPI<br/>/scenes router"]
  API --> ORM["SQLAlchemy models"]
  ORM --> DB[("SQLite<br/>or any SQLAlchemy URL")]
```

### Data model

```mermaid
erDiagram
  SCENE ||--o{ SCENE_OBJECT : contains
  SCENE ||--o{ HISTORY : records
  SCENE {
    int id PK
    string name
    string description
  }
  SCENE_OBJECT {
    int id PK
    int scene_id FK
    string type
    float pos_x
    float pos_y
    float pos_z
    float rot_x
    float rot_y
    float rot_z
  }
  HISTORY {
    int id PK
    int scene_id FK
    string action
  }
```

Deleting a scene cascades to its objects and history.

## Getting started

### With Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- API and interactive docs: http://localhost:8000/docs

### Without Docker

Backend (Python 3.11+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Frontend (Node.js 20.19+ or 22):

```bash
cd frontend-v1
npm ci
npm run dev   # http://localhost:3000
```

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./scene.db` | Any SQLAlchemy database URL |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated list of allowed origins |

## API

| Method | Path | Description |
|---|---|---|
| `GET` | `/scenes/` | List scenes with an object summary |
| `POST` | `/scenes/` | Create a scene |
| `GET` | `/scenes/{id}` | Scene with its objects and history |
| `PUT` | `/scenes/{id}` | Update name and description |
| `DELETE` | `/scenes/{id}` | Delete a scene and everything it contains |
| `POST` | `/scenes/{id}/objects` | Add an object |
| `PUT` | `/scenes/{id}/objects/{objectId}` | Partially update type, position or rotation |
| `DELETE` | `/scenes/{id}/objects/{objectId}` | Remove an object |
| `GET` | `/scenes/{id}/export` | Export the scene as versioned JSON |
| `POST` | `/scenes/import` | Import a scene from JSON |

<details>
<summary>Example — add an object</summary>

```bash
curl -X POST http://localhost:8000/scenes/1/objects \
  -H 'Content-Type: application/json' \
  -d '{"type":"robot","position":{"x":0,"y":0.6,"z":0},"rotation":{"x":0,"y":1.57,"z":0}}'
```

```json
{
  "id": 1,
  "type": "robot",
  "position": { "x": 0.0, "y": 0.6, "z": 0.0 },
  "rotation": { "x": 0.0, "y": 1.57, "z": 0.0 }
}
```
</details>

## Testing

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest -q
```

The suite covers scene and object CRUD through FastAPI's test client against a throwaway SQLite database. CI runs it on every push and pull request, together with a lint and production build of the frontend.

## Security notes

- Request bodies are validated with Pydantic models; unknown scenes and objects return `404`.
- CORS is restricted to configured origins.
- There is no authentication: the app is meant to run locally or behind an authenticated gateway.

## Roadmap

- Typed Pydantic model for partial object updates (currently a free-form dict).
- Alembic migrations and a PostgreSQL profile in Docker Compose.
- Undo / redo driven by the history log.
- Gizmo-based drag and rotate in the viewport.
- Authentication and per-user scenes.

---

<sub>Built by <a href="https://github.com/Chouaibmoumnii">Chouaib Moumni</a>.</sub>
