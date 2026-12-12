from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


# =========================
# SCENE TESTS
# =========================

def test_create_scene():
    response = client.post("/scenes/", json={
        "name": "Test Scene",
        "description": "Test description",
        "objects": []
    })

    assert response.status_code == 200
    data = response.json()

    assert data["name"] == "Test Scene"
    assert "id" in data


def test_get_scenes():
    response = client.get("/scenes/")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_get_scene_detail():
    created = client.post("/scenes/", json={
        "name": "Detail Scene",
        "description": "desc",
        "objects": []
    }).json()

    response = client.get(f"/scenes/{created['id']}")

    assert response.status_code == 200
    data = response.json()

    assert data["id"] == created["id"]
    assert "objects" in data
    assert "history" in data


def test_update_scene():
    created = client.post("/scenes/", json={
        "name": "Old Name",
        "description": "old",
        "objects": []
    }).json()

    response = client.put(f"/scenes/{created['id']}", json={
        "name": "New Name",
        "description": "updated",
        "objects": []
    })

    assert response.status_code == 200
    data = response.json()

    assert data["name"] == "New Name"


def test_delete_scene():
    created = client.post("/scenes/", json={
        "name": "To Delete",
        "description": "temp",
        "objects": []
    }).json()

    response = client.delete(f"/scenes/{created['id']}")

    assert response.status_code == 200
    assert "message" in response.json()


# =========================
# OBJECT TESTS
# =========================

def test_create_object():
    scene = client.post("/scenes/", json={
        "name": "Scene Obj",
        "description": "",
        "objects": []
    }).json()

    response = client.post(f"/scenes/{scene['id']}/objects", json={
        "type": "cube",
        "position": {"x": 1, "y": 2, "z": 3},
        "rotation": {"x": 0, "y": 0, "z": 0}
    })

    assert response.status_code == 200
    data = response.json()

    assert data["type"] == "cube"
    assert data["position"]["x"] == 1


def test_update_object():
    scene = client.post("/scenes/", json={
        "name": "Scene Obj Update",
        "description": "",
        "objects": []
    }).json()

    obj = client.post(f"/scenes/{scene['id']}/objects", json={
        "type": "sphere",
        "position": {"x": 0, "y": 0, "z": 0},
        "rotation": {"x": 0, "y": 0, "z": 0}
    }).json()

    response = client.put(
        f"/scenes/{scene['id']}/objects/{obj['id']}",
        json={
            "type": "cube",
            "position": {"x": 10},
            "rotation": {}
        }
    )

    assert response.status_code == 200
    data = response.json()

    assert data["type"] == "cube"
    assert data["position"]["x"] == 10


def test_delete_object():
    scene = client.post("/scenes/", json={
        "name": "Scene Obj Delete",
        "description": "",
        "objects": []
    }).json()

    obj = client.post(f"/scenes/{scene['id']}/objects", json={
        "type": "cube",
        "position": {"x": 0, "y": 0, "z": 0},
        "rotation": {"x": 0, "y": 0, "z": 0}
    }).json()

    response = client.delete(f"/scenes/{scene['id']}/objects/{obj['id']}")

    assert response.status_code == 200
    assert "deleted" in response.json()["message"]