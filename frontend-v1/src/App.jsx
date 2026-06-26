import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Component } from 'react';
import SceneList from './components/SceneList';
import SceneEditor from './components/SceneEditor';
import EditScene from './components/EditScene';


class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <h2>Something went wrong</h2>
          <p style={{ color: '#666' }}>Please refresh the page or go back to the home page.</p>
          <button 
            onClick={() => window.location.href = '/'}
            style={{ padding: '10px 24px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            Go Home
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<SceneList />} />
          <Route path="/scene/:id" element={<SceneEditor />} />
          <Route path="/scene/edit/:id" element={<EditScene />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;