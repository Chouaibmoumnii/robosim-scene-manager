import axios from "axios";

const API = "http://localhost:8000";

export const getScenes = async () => {
  const res = await axios.get(`${API}/scenes/`);
  return res.data;
};

export const getScene = async (id) => {
  const res = await axios.get(`${API}/scenes/${id}`);
  return res.data;
};

export const createScene = async (data) => {
  const res = await axios.post(`${API}/scenes/`, data);
  return res.data;
};

export const updateScene = async (id, data) => {
  try {
    const existingScene = await getScene(id);
    
    const payload = {
      name: data.name || existingScene.name,
      description: data.description !== undefined ? data.description : existingScene.description,
      objects: existingScene.objects || [] 
    };
    
    console.log('Update payload:', payload);
    const res = await axios.put(`${API}/scenes/${id}`, payload);
    return res.data;
  } catch (error) {
    console.error('Error in updateScene:', error);
    throw error;
  }
};

export const deleteScene = async (id) => {
  const res = await axios.delete(`${API}/scenes/${id}`);
  return res.data;
};

export const addObject = async (sceneId, data) => {
  const res = await axios.post(`${API}/scenes/${sceneId}/objects`, data);
  return res.data;
};

export const updateObject = async (sceneId, objectId, data) => {
  const res = await axios.put(`${API}/scenes/${sceneId}/objects/${objectId}`, data);
  return res.data;
};

export const deleteObject = async (sceneId, objectId) => {
  const res = await axios.delete(`${API}/scenes/${sceneId}/objects/${objectId}`);
  return res.data;
};

export const getEvents = async (sceneId) => {
  const res = await axios.get(`${API}/scenes/${sceneId}`);
  return res.data;
};

export const exportScene = async (sceneId) => {
  const res = await axios.get(`${API}/scenes/${sceneId}/export`);
  return res.data;
};

export const importScene = async (data) => {
  const res = await axios.post(`${API}/scenes/import`, data);
  return res.data;
};