// src/components/SceneViewer.jsx
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';

const Object3D = ({ obj, selected, onClick }) => {
  const colors = {
    robot: '#4FC3F7',
    box: '#FFB74D',
    shelf: '#81C784',
    conveyor: '#90A4AE',
    obstacle: '#EF5350',
    sphere: '#FF6B6B'
  };

  const getShape = (type) => {
    switch(type) {
      case 'robot': return <boxGeometry args={[0.8, 1.2, 0.6]} />;
      case 'box': return <boxGeometry args={[1, 1, 1]} />;
      case 'shelf': return <boxGeometry args={[1.2, 0.1, 0.8]} />;
      case 'conveyor': return <boxGeometry args={[1.5, 0.2, 0.8]} />;
      case 'obstacle': return <cylinderGeometry args={[0.5, 0.5, 1, 8]} />;
      case 'sphere': return <sphereGeometry args={[0.6, 16, 16]} />;
      default: return <boxGeometry args={[0.8, 0.8, 0.8]} />;
    }
  };

  // Adapter le format du backend - gérer les deux formats
  const position = {
    x: obj.position?.x || obj.pos_x || 0,
    y: obj.position?.y || obj.pos_y || 0,
    z: obj.position?.z || obj.pos_z || 0
  };

  const rotation = {
    x: obj.rotation?.x || obj.rot_x || 0,
    y: obj.rotation?.y || obj.rot_y || 0,
    z: obj.rotation?.z || obj.rot_z || 0
  };

  const scale = {
    x: obj.scale?.x || 1,
    y: obj.scale?.y || 1,
    z: obj.scale?.z || 1
  };

  const color = selected ? '#FFD700' : (colors[obj.type] || '#888');

  return (
    <mesh
      position={[position.x, position.y, position.z]}
      rotation={[rotation.x * Math.PI / 180, rotation.y * Math.PI / 180, rotation.z * Math.PI / 180]}
      scale={[scale.x, scale.y, scale.z]}
      onClick={onClick}
      onPointerOver={() => document.body.style.cursor = 'pointer'}
      onPointerOut={() => document.body.style.cursor = 'default'}
    >
      {getShape(obj.type)}
      <meshStandardMaterial 
        color={color}
        emissive={selected ? '#FFD700' : undefined}
        emissiveIntensity={selected ? 0.2 : 0}
        metalness={0.1}
        roughness={0.5}
      />
    </mesh>
  );
};

const SceneViewer = ({ objects, selectedId, onSelect }) => {
  return (
    <div style={{ width: '100%', height: '500px', background: '#1a1a2e', borderRadius: 8, overflow: 'hidden' }}>
      <Canvas camera={{ position: [8, 6, 8] }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 10]} intensity={1} />
        <directionalLight position={[-10, -10, -10]} intensity={0.3} />
        <Grid args={[20, 20]} position={[0, -0.01, 0]} />
        <OrbitControls />
        {objects?.map(obj => (
          <Object3D 
            key={obj.id} 
            obj={obj} 
            selected={selectedId === obj.id}
            onClick={() => onSelect(obj.id)}
          />
        ))}
      </Canvas>
    </div>
  );
};

export default SceneViewer;