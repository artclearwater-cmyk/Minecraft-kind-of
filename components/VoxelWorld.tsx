
import React, { useState, useEffect } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useStore } from '../store';
import { BlockType, BLOCK_COLORS } from '../types';
import * as THREE from 'three';
import { Mobs } from './Mobs';

const Highlighter: React.FC = () => {
  const [pos, setPos] = useState<[number, number, number] | null>(null);
  const isInventoryOpen = useStore(state => state.isInventoryOpen);

  useFrame((state) => {
    if (isInventoryOpen) {
      setPos(null);
      return;
    }
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), state.camera);
    const intersects = raycaster.intersectObjects(state.scene.children, true);
    
    if (intersects.length > 0 && intersects[0].distance < 6) {
      const p = intersects[0].object.position;
      setPos([p.x, p.y, p.z]);
    } else {
      setPos(null);
    }
  });

  if (!pos) return null;

  return (
    <mesh position={pos}>
      <boxGeometry args={[1.02, 1.02, 1.02]} />
      <meshBasicMaterial color="black" wireframe transparent opacity={0.4} />
    </mesh>
  );
};

const Cube: React.FC<{ position: [number, number, number], type: BlockType }> = ({ position, type }) => {
  const addVoxel = useStore((state) => state.addVoxel);
  const removeVoxel = useStore((state) => state.removeVoxel);
  const hotbar = useStore((state) => state.hotbar);
  const activeSlot = useStore((state) => state.activeSlot);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const activeItem = hotbar[activeSlot];
    
    // Right click to place
    if (e.button === 0) {
      const clickedFace = Math.floor(e.faceIndex! / 2);
      let [nx, ny, nz] = position;
      if (clickedFace === 0) nx += 1;
      else if (clickedFace === 1) nx -= 1;
      else if (clickedFace === 2) ny += 1;
      else if (clickedFace === 3) ny -= 1;
      else if (clickedFace === 4) nz += 1;
      else if (clickedFace === 5) nz -= 1;
      addVoxel(nx, ny, nz);
    } 
    // Left click to break (Minecraft style usually left click to break)
    // Here we use native button 2 for right click
  };

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button === 2) { // Right click
      const clickedFace = Math.floor(e.faceIndex! / 2);
      let [nx, ny, nz] = position;
      if (clickedFace === 0) nx += 1;
      else if (clickedFace === 1) nx -= 1;
      else if (clickedFace === 2) ny += 1;
      else if (clickedFace === 3) ny -= 1;
      else if (clickedFace === 4) nz += 1;
      else if (clickedFace === 5) nz -= 1;
      addVoxel(nx, ny, nz);
    } else if (e.button === 0) { // Left click
      removeVoxel(position[0], position[1], position[2]);
    }
  };

  return (
    <mesh 
      position={position} 
      onPointerDown={handlePointerDown}
      onContextMenu={(e) => e.nativeEvent.preventDefault()}
    >
      <boxGeometry />
      <meshStandardMaterial 
        color={BLOCK_COLORS[type]} 
        transparent={type === 'glass'} 
        opacity={type === 'glass' ? 0.4 : 1}
      />
    </mesh>
  );
};

export const VoxelWorld: React.FC = () => {
  const { voxels, time, attackMob, hotbar, activeSlot } = useStore();
  const { camera, scene } = useThree();
  
  const isNight = time > 13000 && time < 23000;
  const sunPos = new THREE.Vector3(
    Math.sin((time / 24000) * Math.PI * 2) * 100,
    Math.cos((time / 24000) * Math.PI * 2) * 100,
    50
  );

  const [playerPosVec] = useState(() => new THREE.Vector3());
  
  useEffect(() => {
    const handleAttack = (e: MouseEvent) => {
      if (e.button !== 0) return; // Only left click
      
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
      const intersects = raycaster.intersectObjects(scene.children, true);
      
      const mobHit = intersects.find(i => i.object.userData.isMob);
      if (mobHit && mobHit.distance < 5) {
        const item = hotbar[activeSlot];
        const damage = item?.type === 'sword' ? 10 : 2;
        attackMob(mobHit.object.userData.mobId, damage);
      }
    };

    window.addEventListener('mousedown', handleAttack);
    return () => window.removeEventListener('mousedown', handleAttack);
  }, [camera, scene, hotbar, activeSlot, attackMob]);

  useFrame((state) => {
    playerPosVec.copy(state.camera.position);
  });

  return (
    <>
      <ambientLight intensity={isNight ? 0.1 : 0.6} />
      <directionalLight position={sunPos} intensity={isNight ? 0.05 : 1} castShadow={!isNight} />
      
      {voxels.map((voxel, index) => (
        <Cube key={`${voxel.pos.join('-')}-${index}`} position={voxel.pos} type={voxel.type} />
      ))}
      
      <Highlighter />
      <Mobs playerPos={playerPosVec} />
    </>
  );
};
