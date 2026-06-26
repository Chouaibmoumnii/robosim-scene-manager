import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getScene, updateScene } from '../api/api';

const EditScene = ({ onSceneUpdated }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    loadSceneData();
  }, [id]);

  const loadSceneData = async () => {
    try {
      setLoadingData(true);
      setError(null);
      const data = await getScene(id);
      setName(data.name || '');
      setDescription(data.description || '');
    } catch (error) {
      console.error('Error loading scene:', error);
      setError('Failed to load scene: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Scene name is required');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const updatedData = {
        name: name.trim(),
        description: description.trim() || '',
        objects: [] 
      };
      
      console.log('Sending update:', updatedData);
      const data = await updateScene(id, updatedData);
      console.log('Update response:', data);
      
      if (onSceneUpdated) {
        onSceneUpdated(data);
      }
      
      navigate('/');
      
    } catch (error) {
      console.error('Error updating scene:', error);
      setError('Failed to update scene: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/');
  };

  if (loadingData) {
    return (
      <div style={{
        padding: 40,
        textAlign: 'center',
        background: '#f5f5f5',
        borderRadius: 8,
        marginBottom: 20
      }}>
        <p>Loading scene data...</p>
      </div>
    );
  }

  return (
    <div style={{
      background: '#f5f5f5',
      padding: 20,
      borderRadius: 8,
      marginBottom: 20,
      maxWidth: 600,
      margin: '0 auto'
    }}>
      <h3 style={{ marginTop: 0, marginBottom: 16 }}> Edit Scene</h3>
      
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14, fontWeight: 600 }}>
              Scene Name *
            </label>
            <input
              type="text"
              placeholder="Enter scene name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                borderRadius: 4,
                border: error ? '2px solid #f44336' : '1px solid #ddd',
                fontSize: 14,
                background: '#fff'
              }}
              autoFocus
              disabled={loading}
            />
          </div>
          
          <div>
            <label style={{ display: 'block', marginBottom: 4, fontSize: 14, fontWeight: 600 }}>
              Description
            </label>
            <input
              type="text"
              placeholder="Enter description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{
                width: '100%',
                padding: 10,
                borderRadius: 4,
                border: '1px solid #ddd',
                fontSize: 14,
                background: '#fff'
              }}
              disabled={loading}
            />
          </div>
          
          {error && (
            <div style={{
              color: '#f44336',
              fontSize: 14,
              padding: 8,
              background: '#ffebee',
              borderRadius: 4
            }}>
              {error}
            </div>
          )}
          
          <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              style={{
                flex: 1,
                padding: '10px 24px',
                background: loading ? '#90A4AE' : '#2196F3',
                color: 'white',
                border: 'none',
                borderRadius: 4,
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1
              }}
            >
              {loading ? 'Updating...' : 'Update Scene'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              style={{
                padding: '10px 24px',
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
      </form>
    </div>
  );
};

export default EditScene;