import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SceneViewer from './SceneViewer';
import { getScene, updateScene, deleteObject, addObject, updateObject } from '../api/api';

const OBJECT_TYPES = ['robot', 'box', 'shelf', 'conveyor', 'obstacle', 'sphere'];

const SceneEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scene, setScene] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [localPosition, setLocalPosition] = useState({ x: '0', y: '0', z: '0' });
  const [localRotation, setLocalRotation] = useState({ x: '0', y: '0', z: '0' });

  useEffect(() => {
    loadScene();
  }, [id]);

  const loadScene = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getScene(id);
      if (!data) throw new Error('No data received');
      setScene(data);
    } catch (error) {
      console.error('Error loading scene:', error);
      setError('Failed to load scene: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const selectedObject = scene?.objects?.find(o => o.id === selectedId);

  useEffect(() => {
    if (selectedObject) {
      const posX = selectedObject.position?.x ?? selectedObject.pos_x ?? 0;
      const posY = selectedObject.position?.y ?? selectedObject.pos_y ?? 0;
      const posZ = selectedObject.position?.z ?? selectedObject.pos_z ?? 0;
      const rotX = selectedObject.rotation?.x ?? selectedObject.rot_x ?? 0;
      const rotY = selectedObject.rotation?.y ?? selectedObject.rot_y ?? 0;
      const rotZ = selectedObject.rotation?.z ?? selectedObject.rot_z ?? 0;
      
      setLocalPosition({
        x: String(posX),
        y: String(posY),
        z: String(posZ)
      });
      setLocalRotation({
        x: String(rotX),
        y: String(rotY),
        z: String(rotZ)
      });
    }
  }, [selectedObject]);

  const updateObjectProperty = (field, value) => {
    if (!selectedObject) return;
    
    let updated = { ...selectedObject };
    updated[field] = value;

    const objects = scene.objects.map(o => 
      o.id === selectedId ? updated : o
    );
    setScene({ ...scene, objects });
  };

  const saveScene = async () => {
    try {
      const sceneData = { 
        name: scene.name, 
        description: scene.description 
      };
      await updateScene(id, sceneData);
      alert(' Scene saved successfully!');
    } catch (error) {
      console.error('Error saving scene:', error);
      alert(' Failed to save scene: ' + (error.response?.data?.detail || error.message));
    }
  };

  const removeObject = async () => {
    if (!selectedId) return;
    if (!confirm('Delete this object?')) return;
    try {
      await deleteObject(id, selectedId);
      setScene({ 
        ...scene, 
        objects: scene.objects.filter(o => o.id !== selectedId) 
      });
      setSelectedId(null);
    } catch (error) {
      console.error('Error deleting object:', error);
      alert('Failed to delete object: ' + (error.response?.data?.detail || error.message));
    }
  };

  const addNewObject = async (type) => {
    const newObject = {
      type: type,
      position: {
        x: Math.random() * 4 - 2,
        y: 0.5,
        z: Math.random() * 4 - 2
      },
      rotation: {
        x: 0,
        y: 0,
        z: 0
      }
    };
    
    try {
      console.log('Adding object:', newObject); 
      const data = await addObject(id, newObject);
      console.log('Object added:', data); 
      setScene({ ...scene, objects: [...scene.objects, data] });
    } catch (error) {
      console.error('Error adding object:', error);
      alert('Failed to add object: ' + (error.response?.data?.detail || error.message));
    }
  };

  const handleUpdateObject = async () => {
    if (!selectedObject) return;
    
    try {
      setUpdating(true);
      
      const updateData = {
        position: {
          x: parseFloat(localPosition.x) || 0,
          y: parseFloat(localPosition.y) || 0,
          z: parseFloat(localPosition.z) || 0
        },
        rotation: {
          x: parseFloat(localRotation.x) || 0,
          y: parseFloat(localRotation.y) || 0,
          z: parseFloat(localRotation.z) || 0
        }
      };
      
      console.log('Updating object:', selectedId, updateData);
      const updated = await updateObject(id, selectedId, updateData);
      console.log('Object updated:', updated);
      
      const objects = scene.objects.map(o => 
        o.id === selectedId ? updated : o
      );
      setScene({ ...scene, objects });
      
      alert('Object updated successfully!');
    } catch (error) {
      console.error('Error updating object:', error);
      alert(' Failed to update object: ' + (error.response?.data?.detail || error.message));
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading scene...</div>;
  
  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <h2 style={{ color: '#f44336' }}>Error</h2>
        <p>{error}</p>
        <button 
          onClick={() => navigate('/')}
          style={{ padding: '10px 24px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
        >
          Go Home
        </button>
      </div>
    );
  }

  if (!scene) return <div style={{ padding: 40, textAlign: 'center' }}>Scene not found</div>;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: 20,
        padding: '10px 20px',
        background: '#f5f5f5',
        borderRadius: 8
      }}>
        <div>
          <h2 style={{ margin: 0 }}>{scene.name || 'Unnamed Scene'}</h2>
          <span style={{ fontSize: 14, color: '#666' }}>
            {scene.objects?.length || 0} objects
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button 
            onClick={() => navigate('/')} 
            style={{ padding: '8px 16px', cursor: 'pointer' }}
          >
            ← Back
          </button>
          <button 
            onClick={saveScene} 
            style={{ 
              padding: '8px 24px', 
              background: '#4CAF50', 
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer'
            }}
          >
             Save Scene
          </button>
        </div>
      </div>

      <SceneViewer 
        objects={scene.objects || []} 
        selectedId={selectedId}
        onSelect={setSelectedId}
      />

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '1fr 1fr',
        gap: 20,
        marginTop: 20
      }}>
        <div style={{ 
          background: '#f5f5f5', 
          padding: 16, 
          borderRadius: 8 
        }}>
          <h4>Add Object</h4>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {OBJECT_TYPES.map(type => (
              <button
                key={type}
                onClick={() => addNewObject(type)}
                style={{
                  padding: '6px 14px',
                  background: '#2196F3',
                  color: 'white',
                  border: 'none',
                  borderRadius: 4,
                  cursor: 'pointer',
                  textTransform: 'capitalize'
                }}
              >
                + {type}
              </button>
            ))}
          </div>
        </div>

        <div style={{ 
          background: '#f5f5f5', 
          padding: 16, 
          borderRadius: 8 
        }}>
          <h4>Properties</h4>
          {selectedObject ? (
            <div>
              <p><strong>ID:</strong> {selectedObject.id}</p>
              <p><strong>Type:</strong> {selectedObject.type}</p>
              
              <div style={{ marginTop: 10 }}>
                <label><strong>Position</strong></label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 4 }}>
                  {['x', 'y', 'z'].map(axis => (
                    <div key={axis}>
                      <label style={{ fontSize: 12 }}>{axis.toUpperCase()}</label>
                      <input
                        type="text"
                        value={localPosition[axis]}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                            setLocalPosition({ ...localPosition, [axis]: value });
                          }
                        }}
                        style={{ 
                          width: '100%', 
                          padding: 4, 
                          borderRadius: 4, 
                          border: '1px solid #ddd',
                          fontFamily: 'monospace'
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                <label><strong>Rotation (degrees)</strong></label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 4 }}>
                  {['x', 'y', 'z'].map(axis => (
                    <div key={axis}>
                      <label style={{ fontSize: 12 }}>{axis.toUpperCase()}</label>
                      <input
                        type="text"
                        value={localRotation[axis]}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === '' || /^-?\d*\.?\d*$/.test(value)) {
                            setLocalRotation({ ...localRotation, [axis]: value });
                          }
                        }}
                        style={{ 
                          width: '100%', 
                          padding: 4, 
                          borderRadius: 4, 
                          border: '1px solid #ddd',
                          fontFamily: 'monospace'
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 15 }}>
                <button 
                  onClick={handleUpdateObject}
                  disabled={updating}
                  style={{ 
                    flex: 1,
                    padding: '8px 16px',
                    background: updating ? '#90A4AE' : '#4CAF50',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: updating ? 'not-allowed' : 'pointer'
                  }}
                >
                  {updating ? 'Updating...' : ' Update Object'}
                </button>
                <button 
                  onClick={removeObject} 
                  style={{ 
                    padding: '8px 16px',
                    background: '#f44336',
                    color: 'white',
                    border: 'none',
                    borderRadius: 4,
                    cursor: 'pointer'
                  }}
                >
                   Delete Object
                </button>
              </div>
            </div>
          ) : (
            <p style={{ color: '#666' }}>Click on an object in the 3D scene to edit</p>
          )}
        </div>
      </div>

      <div style={{ 
        marginTop: 20,
        background: '#f5f5f5', 
        padding: 16, 
        borderRadius: 8 
      }}>
        <h4>📋 Recent Events</h4>
        <div style={{ maxHeight: 150, overflowY: 'auto' }}>
          {!scene.history || scene.history.length === 0 ? (
            <p style={{ color: '#666' }}>No events yet</p>
          ) : (
            scene.history.slice(0, 10).map((event, index) => (
              <div key={index} style={{ 
                padding: '4px 0',
                borderBottom: '1px solid #eee',
                fontSize: 14
              }}>
                <span style={{ color: '#666', marginRight: 10 }}>
                  #{event.id || index + 1}
                </span>
                <span>{event.action || event.message || 'Unknown event'}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SceneEditor;