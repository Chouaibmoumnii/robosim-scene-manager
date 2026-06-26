from pydantic import BaseModel


class SceneCreate(BaseModel):
    name: str
    description: str


class SceneResponse(BaseModel):
    id: int
    name: str
    description: str

    objects: list = []
    history: list = []

    class Config:
        from_attributes = True
class Position(BaseModel):
    x: float
    y: float
    z: float


class Rotation(BaseModel):
    x: float
    y: float
    z: float

class ObjectCreate(BaseModel):
    type: str
    position: Position
    rotation: Rotation