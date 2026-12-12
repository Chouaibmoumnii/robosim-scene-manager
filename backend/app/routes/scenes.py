from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from ..database import get_db
from ..schemas import SceneCreate, SceneResponse, ObjectCreate
from ..models import Scene, SceneObject, History
from typing import List, Optional
import json
from datetime import datetime

router = APIRouter(
    prefix="/scenes",
    tags=["Scenes"]
)


class SceneObjectResponse(BaseModel):
    id: int
    type: str
    pos_x: float
    pos_y: float
    pos_z: float
    rot_x: float
    rot_y: float
    rot_z: float

class HistoryResponse(BaseModel):
    id: int
    action: str

class SceneDetailResponse(BaseModel):
    id: int
    name: str
    description: str
    objects: List[SceneObjectResponse]
    history: List[HistoryResponse]

# =========================
# SCENE CRUD
# =========================

@router.post("/", response_model=SceneResponse)
def create_scene(scene: SceneCreate, db: Session = Depends(get_db)):
    new_scene = Scene(
        name=scene.name,
        description=scene.description
    )

    db.add(new_scene)
    db.commit()
    db.refresh(new_scene)

    return new_scene


@router.get("/", response_model=list[SceneResponse])
def get_scenes(db: Session = Depends(get_db)):
    scenes = db.query(Scene).all()

    return [
        SceneResponse(
            id=s.id,
            name=s.name,
            description=s.description,
            objects=[{"id": o.id, "type": o.type} for o in s.objects],
        )
        for s in scenes
    ]
@router.get("/{scene_id}", response_model=SceneDetailResponse)
def get_scene(scene_id: int, db: Session = Depends(get_db)):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()

    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    return SceneDetailResponse(
        id=scene.id,
        name=scene.name,
        description=scene.description,

        objects=[
            SceneObjectResponse(
                id=obj.id,
                type=obj.type,
                pos_x=obj.pos_x,
                pos_y=obj.pos_y,
                pos_z=obj.pos_z,
                rot_x=obj.rot_x,
                rot_y=obj.rot_y,
                rot_z=obj.rot_z,
            )
            for obj in scene.objects
        ],

        history=[
            HistoryResponse(
                id=h.id,
                action=h.action
            )
            for h in scene.history
        ]
    )


@router.put("/{scene_id}", response_model=SceneResponse)
def update_scene(scene_id: int, payload: SceneCreate, db: Session = Depends(get_db)):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()

    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    scene.name = payload.name
    scene.description = payload.description

    db.commit()
    db.refresh(scene)

    return scene


@router.delete("/{scene_id}")
def delete_scene(scene_id: int, db: Session = Depends(get_db)):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()

    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    db.delete(scene)
    db.commit()

    return {"message": "Scene deleted"}

@router.post("/{scene_id}/objects")
def create_object(scene_id: int, payload: ObjectCreate, db: Session = Depends(get_db)):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()

    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    obj = SceneObject(
        scene_id=scene_id,
        type=payload.type,

        pos_x=payload.position.x,
        pos_y=payload.position.y,
        pos_z=payload.position.z,

        rot_x=payload.rotation.x,
        rot_y=payload.rotation.y,
        rot_z=payload.rotation.z
    )

    db.add(obj)

    history = History(
        scene_id=scene_id,
        action=f"Created {payload.type}"
    )

    db.add(history)

    db.commit()
    db.refresh(obj)

    return {
        "id": obj.id,
        "type": obj.type,
        "position": {"x": obj.pos_x, "y": obj.pos_y, "z": obj.pos_z},
        "rotation": {"x": obj.rot_x, "y": obj.rot_y, "z": obj.rot_z},
    }

@router.put("/{scene_id}/objects/{object_id}")
def update_object(
    scene_id: int, 
    object_id: int, 
    payload: dict, 
    db: Session = Depends(get_db)
):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()
    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    obj = db.query(SceneObject).filter(
        SceneObject.id == object_id,
        SceneObject.scene_id == scene_id
    ).first()

    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")

    if "type" in payload:
        obj.type = payload["type"]
    
    if "position" in payload:
        position = payload["position"]
        if "x" in position:
            obj.pos_x = position["x"]
        if "y" in position:
            obj.pos_y = position["y"]
        if "z" in position:
            obj.pos_z = position["z"]
    
    if "rotation" in payload:
        rotation = payload["rotation"]
        if "x" in rotation:
            obj.rot_x = rotation["x"]
        if "y" in rotation:
            obj.rot_y = rotation["y"]
        if "z" in rotation:
            obj.rot_z = rotation["z"]

    history = History(
        scene_id=scene_id,
        action=f"Updated object {obj.id} ({obj.type})"
    )
    db.add(history)

    db.commit()
    db.refresh(obj)

    return {
        "id": obj.id,
        "type": obj.type,
        "position": {
            "x": obj.pos_x,
            "y": obj.pos_y,
            "z": obj.pos_z
        },
        "rotation": {
            "x": obj.rot_x,
            "y": obj.rot_y,
            "z": obj.rot_z
        }
    }

@router.delete("/{scene_id}/objects/{object_id}")
def delete_object(
    scene_id: int, 
    object_id: int, 
    db: Session = Depends(get_db)
):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()
    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")

    obj = db.query(SceneObject).filter(
        SceneObject.id == object_id,
        SceneObject.scene_id == scene_id
    ).first()

    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")

    obj_type = obj.type

    db.delete(obj)

    history = History(
        scene_id=scene_id,
        action=f"Deleted object {object_id} ({obj_type})"
    )
    db.add(history)

    db.commit()

    return {"message": f"Object {object_id} deleted successfully"}

@router.get("/{scene_id}/export")
def export_scene(scene_id: int, db: Session = Depends(get_db)):
    scene = db.query(Scene).filter(Scene.id == scene_id).first()
    
    if not scene:
        raise HTTPException(status_code=404, detail="Scene not found")
    
    export_data = {
        "version": "1.0",
        "exported_at": datetime.now().isoformat(),
        "scene": {
            "id": scene.id,
            "name": scene.name,
            "description": scene.description,
            "objects": [
                {
                    "id": obj.id,
                    "type": obj.type,
                    "position": {
                        "x": obj.pos_x,
                        "y": obj.pos_y,
                        "z": obj.pos_z
                    },
                    "rotation": {
                        "x": obj.rot_x,
                        "y": obj.rot_y,
                        "z": obj.rot_z
                    }
                }
                for obj in scene.objects
            ],
            "history": [
                {
                    "id": h.id,
                    "action": h.action
                }
                for h in scene.history
            ]
        }
    }
    
    return export_data

@router.post("/import")
def import_scene(payload: dict, db: Session = Depends(get_db)):
    try:
        if "scene" not in payload:
            raise HTTPException(status_code=400, detail="Invalid format: 'scene' key required")
        
        scene_data = payload["scene"]
        
        if "name" not in scene_data:
            raise HTTPException(status_code=400, detail="Invalid format: 'name' required")
        
        new_scene = Scene(
            name=scene_data.get("name", "Imported Scene"),
            description=scene_data.get("description", "")
        )
        
        db.add(new_scene)
        db.commit()
        db.refresh(new_scene)
        
        for obj_data in scene_data.get("objects", []):
            obj = SceneObject(
                scene_id=new_scene.id,
                type=obj_data.get("type", "box"),
                pos_x=obj_data.get("position", {}).get("x", 0),
                pos_y=obj_data.get("position", {}).get("y", 0),
                pos_z=obj_data.get("position", {}).get("z", 0),
                rot_x=obj_data.get("rotation", {}).get("x", 0),
                rot_y=obj_data.get("rotation", {}).get("y", 0),
                rot_z=obj_data.get("rotation", {}).get("z", 0)
            )
            db.add(obj)
        
        history = History(
            scene_id=new_scene.id,
            action=f"Imported scene with {len(scene_data.get('objects', []))} objects"
        )
        db.add(history)
        
        db.commit()
        db.refresh(new_scene)
        
        return {
            "message": "Scene imported successfully",
            "scene_id": new_scene.id,
            "name": new_scene.name
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Import failed: {str(e)}")
