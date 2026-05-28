import React, { useMemo, useCallback, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Desk3D from './Desk3D';
import MeetingRoom3D from './MeetingRoom3D';

const Floor = React.memo(() => {
  const floorGeometry = useMemo(() => [20, 15], []);
  
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5, 0, 4]} receiveShadow>
      <planeGeometry args={floorGeometry} />
      <meshStandardMaterial color="#e5e7eb" />
    </mesh>
  );
});

Floor.displayName = 'Floor';

const CameraController = React.memo(() => {
  return (
    <OrbitControls
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={5}
      maxDistance={30}
      target={[5, 0, 4]}
      enableDamping
      dampingFactor={0.05}
      screenSpacePanning={false}
    />
  );
});

CameraController.displayName = 'CameraController';

const Lights = React.memo(() => {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1}
        castShadow={false}
      />
      <pointLight position={[5, 10, 5]} intensity={0.5} />
    </>
  );
});

Lights.displayName = 'Lights';

const WebGLErrorHandler = ({ onError }) => {
  const { gl } = useThree();

  useEffect(() => {
    const handleContextLost = (event) => {
      event.preventDefault();
      console.warn('WebGL context lost');
      onError?.('context_lost');
    };

    const handleContextRestored = () => {
      console.log('WebGL context restored');
      onError?.('context_restored');
    };

    gl.domElement.addEventListener('webglcontextlost', handleContextLost);
    gl.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    return () => {
      gl.domElement.removeEventListener('webglcontextlost', handleContextLost);
      gl.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
    };
  }, [gl, onError]);

  return null;
};

function OfficeContent({ workspaces, onWorkspaceClick, heatmapMode, heatmapDataMap }) {
  const handleDeskClick = useCallback(
    (workspace, heatmapData) => {
      onWorkspaceClick(workspace, heatmapData);
    },
    [onWorkspaceClick]
  );

  const renderedWorkspaces = useMemo(() => {
    return workspaces.map((workspace) => {
      const heatmapData = heatmapDataMap?.[workspace.id];
      
      return workspace.type === 'desk' ? (
        <Desk3D
          key={workspace.id}
          workspace={workspace}
          onClick={handleDeskClick}
          heatmapMode={heatmapMode}
          heatmapData={heatmapData}
        />
      ) : (
        <MeetingRoom3D
          key={workspace.id}
          workspace={workspace}
          onClick={handleDeskClick}
          heatmapMode={heatmapMode}
          heatmapData={heatmapData}
        />
      );
    });
  }, [workspaces, handleDeskClick, heatmapMode, heatmapDataMap]);

  return (
    <>
      <Floor />
      {renderedWorkspaces}
    </>
  );
}

const OfficeContentMemo = React.memo(OfficeContent);

const OfficeScene = ({ workspaces, onWorkspaceClick, heatmapMode, heatmapDataMap }) => {
  const dpr = useMemo(() => [1, Math.min(window.devicePixelRatio, 2)], []);

  return (
    <Canvas
      camera={{ position: [15, 15, 15], fov: 50 }}
      style={{ background: '#f3f4f6' }}
      dpr={dpr}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      }}
      performance={{ min: 0.5 }}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = process.env.NODE_ENV === 'development';
      }}
    >
      <WebGLErrorHandler />
      <Lights />
      <OfficeContentMemo 
        workspaces={workspaces} 
        onWorkspaceClick={onWorkspaceClick}
        heatmapMode={heatmapMode}
        heatmapDataMap={heatmapDataMap}
      />
      <CameraController />
    </Canvas>
  );
};

export default OfficeScene;
