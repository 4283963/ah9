import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Text } from '@react-three/drei';
import { getHeatmapColor } from '../utils/heatmap';

const COLORS = {
  available: '#3b82f6',
  availableHover: '#2563eb',
  occupied: '#ef4444',
  occupiedHover: '#dc2626',
  maintenance: '#f59e0b',
  maintenanceHover: '#d97706',
  wallGray: '#9ca3af',
  tableWood: '#78716c',
  chairDark: '#57534e',
};

const CHAIR_ANGLES = [0, 60, 120, 180, 240, 300];

const adjustColorBrightness = (hex, factor) => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) * factor));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) * factor));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) * factor));
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
};

const MeetingRoom3D = React.memo(({ workspace, onClick, heatmapMode, heatmapData }) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();

  const { roomColor, wallGeometry, floorGeometry, roomGeometry, displayText } = useMemo(() => {
    let baseColor, hoverColor;
    
    if (heatmapMode && heatmapData) {
      baseColor = getHeatmapColor(heatmapData.heatScore || 0);
      hoverColor = adjustColorBrightness(baseColor, 0.9);
    } else {
      baseColor = workspace.status === 'occupied' 
        ? COLORS.occupied 
        : workspace.status === 'maintenance' 
          ? COLORS.maintenance 
          : COLORS.available;
      
      hoverColor = workspace.status === 'occupied' 
        ? COLORS.occupiedHover 
        : workspace.status === 'maintenance' 
          ? COLORS.maintenanceHover 
          : COLORS.availableHover;
    }

    let topText = workspace.name;
    let bottomText = `¥${workspace.pricePerHour}/小时 · ${workspace.capacity}人`;

    if (heatmapMode && heatmapData) {
      const utilization = heatmapData.utilizationRate || 0;
      topText = `${workspace.name} · ${utilization}%`;
      bottomText = heatmapData.priceAdjustment || '';
    }

    return {
      roomColor: hovered ? hoverColor : baseColor,
      wallGeometry: [0.05, 2, 3],
      floorGeometry: [3, 0.05, 3],
      roomGeometry: [3, 2, 3],
      displayText: { top: topText, bottom: bottomText }
    };
  }, [workspace.status, workspace.name, workspace.pricePerHour, workspace.capacity, hovered, heatmapMode, heatmapData]);

  const { tableGeometry, chairGeometry } = useMemo(() => ({
    tableGeometry: [0.8, 0.8, 0.05, 32],
    chairGeometry: [0.15, 0.15, 0.5, 16],
  }), []);

  useEffect(() => {
    const currentGroup = groupRef.current;
    return () => {
      if (currentGroup) {
        currentGroup.traverse((child) => {
          if (child.isMesh) {
            if (child.geometry) {
              child.geometry.dispose();
            }
            if (child.material) {
              if (Array.isArray(child.material)) {
                child.material.forEach(m => m.dispose());
              } else {
                child.material.dispose();
              }
            }
          }
        });
      }
    };
  }, []);

  const chairPositions = useMemo(() => 
    CHAIR_ANGLES.map((angle) => {
      const rad = (angle * Math.PI) / 180;
      return [Math.cos(rad) * 0.8, 0.25, Math.sin(rad) * 0.8];
    }),
  []);

  const emissiveIntensity = heatmapMode && heatmapData ? Math.min(0.5, heatmapData.heatScore || 0) : 0;

  return (
    <group
      ref={groupRef}
      position={[workspace.position.x, 0, workspace.position.z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick(workspace, heatmapData);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh position={[0, 1, 0]} scale={hovered ? 1.02 : 1}>
        <boxGeometry args={roomGeometry} />
        <meshStandardMaterial
          color={roomColor}
          emissive={roomColor}
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={0.3}
          depthWrite={false}
        />
      </mesh>

      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={floorGeometry} />
        <meshStandardMaterial 
          color={roomColor}
          emissive={roomColor}
          emissiveIntensity={emissiveIntensity * 0.5}
        />
      </mesh>

      <mesh position={[-1.5, 1, 0]}>
        <boxGeometry args={wallGeometry} />
        <meshStandardMaterial color={COLORS.wallGray} />
      </mesh>
      <mesh position={[1.5, 1, 0]}>
        <boxGeometry args={wallGeometry} />
        <meshStandardMaterial color={COLORS.wallGray} />
      </mesh>
      <mesh position={[0, 1, -1.5]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={wallGeometry} />
        <meshStandardMaterial color={COLORS.wallGray} />
      </mesh>
      <mesh position={[0, 1, 1.5]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={wallGeometry} />
        <meshStandardMaterial color={COLORS.wallGray} />
      </mesh>

      <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={tableGeometry} />
        <meshStandardMaterial color={COLORS.tableWood} />
      </mesh>

      {chairPositions.map((pos, i) => (
        <mesh key={i} position={pos}>
          <cylinderGeometry args={chairGeometry} />
          <meshStandardMaterial color={COLORS.chairDark} />
        </mesh>
      ))}

      <Text
        position={[0, 2.2, 0]}
        fontSize={0.28}
        color="#1f2937"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.015}
        outlineColor="#ffffff"
        maxWidth={2.8}
      >
        {displayText.top}
      </Text>

      <Text
        position={[0, 2.5, 0]}
        fontSize={0.13}
        color="#374151"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.008}
        outlineColor="#ffffff"
        maxWidth={2.8}
      >
        {displayText.bottom}
      </Text>
    </group>
  );
});

MeetingRoom3D.displayName = 'MeetingRoom3D';

export default MeetingRoom3D;
