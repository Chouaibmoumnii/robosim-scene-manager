from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base
from sqlalchemy import Float

class Scene(Base):
    __tablename__ = "scenes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    description = Column(String)

    objects = relationship("SceneObject", back_populates="scene", cascade="all, delete-orphan")
    history = relationship("History", back_populates="scene", cascade="all, delete-orphan")



class SceneObject(Base):
    __tablename__ = "scene_objects"

    id = Column(Integer, primary_key=True, autoincrement=True)
    type = Column(String)

    pos_x = Column(Float)
    pos_y = Column(Float)
    pos_z = Column(Float)

    rot_x = Column(Float)
    rot_y = Column(Float)
    rot_z = Column(Float)

    scene_id = Column(Integer, ForeignKey("scenes.id"))

    scene = relationship("Scene", back_populates="objects")


class History(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String)

    scene_id = Column(Integer, ForeignKey("scenes.id"))

    scene = relationship("Scene", back_populates="history")