import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Text } from '@react-three/drei';
import { getHeatmapColor } from '../utils/heatmap';

const COLORS = {
  available: '#22c55e',
  availableHover: '#16a34a',
  occupied: '#ef4444',
  occupiedHover: '#dc2626',
  maintenance: '#f59e0b',
  maintenanceHover: '#d97706',
  deskGray: '#6b7280',
  dividerGray: '#9ca3af',
};

const adjustColorBrightness = (hex, factor) => {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, Math.max(0, (num >> 16) * factor));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) * factor));
  const b = Math.min(255, Math.max(0, (num & 0x0000FF) * factor));
  return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
};

const Desk3D = React.memo(({ workspace, onClick, heatmapMode, heatmapData }) => {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();

  const { deskColor, legGeometry, dividerGeometry, deskGeometry, displayText } = useMemo(() => {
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
    let bottomText = `¥${workspace.pricePerHour}/小时`;

    if (heatmapMode && heatmapData) {
      const utilization = heatmapData.utilizationRate || 0;
      topText = `${workspace.name} · ${utilization}%`;
      bottomText = heatmapData.priceAdjustment || '';
    }

    return {
      deskColor: hovered ? hoverColor : baseColor,
      legGeometry: [0.05, 0.4, 0.05],
      dividerGeometry: [1, 0.6, 0.03],
      deskGeometry: [1.2, 0.05, 0.8],
      displayText: { top: topText, bottom: bottomText }
    };
  }, [workspace.status, workspace.name, workspace.pricePerHour, hovered, heatmapMode, heatmapData]);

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
      <mesh position={[0, 0.4, 0]} scale={hovered ? 1.05 : 1}>
        <boxGeometry args={deskGeometry} />
        <meshStandardMaterial 
          color={deskColor}
          emissive={deskColor}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      <mesh position={[-0.5, 0.2, -0.3]}>
        <boxGeometry args={legGeometry} />
        <meshStandardMaterial color={COLORS.deskGray} />
      </mesh>
      <mesh position={[0.5, 0.2, -0.3]}>
        <boxGeometry args={legGeometry} />
        <meshStandardMaterial color={COLORS.deskGray} />
      </mesh>
      <mesh position={[-0.5, 0.2, 0.3]}>
        <boxGeometry args={legGeometry} />
        <meshStandardMaterial color={COLORS.deskGray} />
      </mesh>
      <mesh position={[0.5, 0.2, 0.3]}>
        <boxGeometry args={legGeometry} />
        <meshStandardMaterial color={COLORS.deskGray} />
      </mesh>

      <mesh position={[0, 0.75, -0.35]}>
        <boxGeometry args={dividerGeometry} />
        <meshStandardMaterial color={COLORS.dividerGray} />
      </mesh>

      <Text
        position={[0, 0.5, 0]}
        fontSize={0.18}
        color="#1f2937"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.01}
        outlineColor="#ffffff"
        maxWidth={1.1}
      >
        {displayText.top}
      </Text>

      <Text
        position={[0, 0.95, 0]}
        fontSize={0.09}
        color="#374151"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.005}
        outlineColor="#ffffff"
        maxWidth={1.1}
      >
        {displayText.bottom}
      </Text>
    </group>
  );
});

Desk3D.displayName = 'Desk3D';

export default Desk3D;
