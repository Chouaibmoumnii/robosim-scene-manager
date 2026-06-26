import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getScenes, createScene, updateScene, deleteScene, exportScene, importScene } from '../api/api';

const SceneList = () => {
  const [scenes, setScenes] = useState([]);
  const [newName, setNewName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadScenes();
  }, []);

  const loadScenes = async () => {
    try {
      setLoading(true);
      const data = await getScenes();
      setScenes(data || []);
    } catch (error) {
      console.error('Error loading scenes:', error);
      alert('Failed to load scenes');
    } finally {
      setLoading(false);
    }
  };

  const addScene = async () => {
    if (!newName.trim()) return;
    try {
      const data = await createScene({ 
        name: newName, 
        description: description || '', 
        objects: [] 
      });
      setScenes([...scenes, data]);
      setNewName('');
      setDescription('');
    } catch (error) {
      console.error('Error creating scene:', error);
      alert('Failed to create scene');
    }
  };

  const removeScene = async (id) => {
    if (!confirm('Delete this scene?')) return;
    try {
      await deleteScene(id);
      setScenes(scenes.filter(s => s.id !== id));
    } catch (error) {
      console.error('Error deleting scene:', error);
      alert('Failed to delete scene');
    }
  };

  const startEditing = (scene) => {
    setEditingId(scene.id);
    setEditName(scene.name);
    setEditDescription(scene.description || '');
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditName('');
    setEditDescription('');
  };

  const saveEdit = async (id) => {
    if (!editName.trim()) {
      alert('Scene name is required');
      return;
    }
    try {
      const updatedScene = {
        name: editName,
        description: editDescription
      };
      const data = await updateScene(id, updatedScene);
      setScenes(scenes.map(s => s.id === id ? { ...s, ...data } : s));
      cancelEditing();
    } catch (error) {
      console.error('Error updating scene:', error);
      alert('Failed to update scene: ' + (error.response?.data?.detail || error.message));
    }
  };



  const handleExport = async (sceneId, sceneName) => {
    try {
      setExporting(true);
      const data = await exportScene(sceneId);
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${sceneName || 'scene'}_${sceneId}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Error exporting scene:', error);
      alert('Failed to export scene: ' + (error.response?.data?.detail || error.message));
    } finally {
      setExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
      setImporting(true);
      const text = await file.text();
      const data = JSON.parse(text);
      
      console.log('Import data:', data);
      
      if (!data.scene || !data.scene.name) {
        alert('Invalid file format: missing "scene" or "name"');
        return;
      }
      
      if (!confirm(`Import scene "${data.scene.name}"?`)) {
        return;
      }
      
      const result = await importScene(data);
      alert(` Scene "${result.name}" imported successfully!`);
      
      await loadScenes();
      
    } catch (error) {
      console.error('Error importing scene:', error);
      if (error instanceof SyntaxError) {
        alert('Invalid JSON file: Please check the file format');
      } else {
        alert('Failed to import scene: ' + (error.response?.data?.detail || error.message));
      }
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  if (loading) return <div style={{ padding: 40 }}>Loading...</div>;

  return (
    <div style={{ padding: 40, maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>RoboSim Scenes</h1>
        <div>
          <button
            onClick={handleImportClick}
            disabled={importing}
            style={{
              padding: '10px 20px',
              background: importing ? '#90A4AE' : '#FF9800',
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: importing ? 'not-allowed' : 'pointer'
            }}
          >
             {importing ? 'Importing...' : 'Import Scene'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, margin: '20px 0' }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            placeholder="Scene name *"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addScene()}
            style={{ flex: 1, padding: 10, borderRadius: 4, border: '1px solid #ddd' }}
          />
          <button 
            onClick={addScene} 
            style={{ 
              padding: '10px 24px', 
              background: '#4CAF50', 
              color: 'white',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            Create Scene
          </button>
        </div>
        <input
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && addScene()}
          style={{ padding: 10, borderRadius: 4, border: '1px solid #ddd' }}
        />
      </div>

      <div>
        {scenes.length === 0 ? (
          <p style={{ color: '#666' }}>No scenes yet. Create one above!</p>
        ) : (
          scenes.map(scene => (
            <div key={scene.id} style={{
              padding: 16,
              marginBottom: 10,
              border: '1px solid #ddd',
              borderRadius: 6,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              transition: 'background 0.2s',
              background: editingId === scene.id ? '#e3f2fd' : 'white'
            }}
            onMouseEnter={(e) => {
              if (editingId !== scene.id) {
                e.currentTarget.style.background = '#f5f5f5';
              }
            }}
            onMouseLeave={(e) => {
              if (editingId !== scene.id) {
                e.currentTarget.style.background = 'white';
              }
            }}>
              {editingId === scene.id ? (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Scene name"
                    style={{ 
                      padding: 8, 
                      borderRadius: 4, 
                      border: '1px solid #2196F3',
                      fontSize: 16,
                      fontWeight: 'bold'
                    }}
                    autoFocus
                  />
                  <input
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Description (optional)"
                    style={{ 
                      padding: 8, 
                      borderRadius: 4, 
                      border: '1px solid #ddd'
                    }}
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => saveEdit(scene.id)}
                      style={{
                        padding: '6px 16px',
                        background: '#4CAF50',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                       Save
                    </button>
                    <button
                      onClick={cancelEditing}
                      style={{
                        padding: '6px 16px',
                        background: '#999',
                        color: 'white',
                        border: 'none',
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div 
                    style={{ flex: 1, cursor: 'pointer' }}
                    onClick={() => navigate(`/scene/${scene.id}`)}
                  >
                    <strong>{scene.name}</strong>
                    {scene.description && (
                      <div style={{ fontSize: 14, color: '#666', marginTop: 2 }}>
                        {scene.description}
                      </div>
                    )}
                    <div style={{ fontSize: 13, color: '#999', marginTop: 4 }}>
                      {scene.objects?.length || 0} objects
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button 
                      onClick={() => handleExport(scene.id, scene.name)}
                      disabled={exporting}
                      style={{ 
                        background: exporting ? '#90A4AE' : '#4CAF50', 
                        color: 'white', 
                        border: 'none', 
                        padding: '6px 16px', 
                        borderRadius: 4,
                        cursor: exporting ? 'not-allowed' : 'pointer'
                      }}
                    >
                       Export
                    </button>
                    <button 
                      onClick={() => navigate(`/scene/edit/${scene.id}`)}
                      style={{ 
                        background: '#FF9800', 
                        color: 'white', 
                        border: 'none', 
                        padding: '6px 16px', 
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                       Edit
                    </button>
                  
                    <button 
                      onClick={() => removeScene(scene.id)}
                      style={{ 
                        background: '#f44336', 
                        color: 'white', 
                        border: 'none', 
                        padding: '6px 16px', 
                        borderRadius: 4,
                        cursor: 'pointer'
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default SceneList;