
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useStore } from '../store';
import { Mob as MobType, MobType as MT } from '../types';
import * as THREE from 'three';

const MOB_COLORS: Record<MT, string> = {
  zombie: '#2d5a27',
  skeleton: '#f0f0f0',
  spider: '#1a1a1a',
  cow: '#4b3621',
  pig: '#ffc0cb',
  chicken: '#ffffff'
};

const MobModel: React.FC<{ mob: MobType, playerPos: THREE.Vector3 }> = ({ mob, playerPos }) => {
  const meshRef = useRef<THREE.Group>(null);
  const { updateMobPos, updateStats } = useStore();
  const isHostile = ['zombie', 'skeleton', 'spider'].includes(mob.type);
  
  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const currentPos = new THREE.Vector3(...mob.pos);
    const direction = new THREE.Vector3();
    
    if (isHostile) {
      direction.subVectors(playerPos, currentPos).normalize();
      const speed = mob.type === 'spider' ? 4 : 2;
      currentPos.add(direction.multiplyScalar(speed * delta));
      
      if (currentPos.distanceTo(playerPos) < 1.6) {
        if (Math.random() < 0.02) {
          updateStats(-4, 0);
        }
      }
    } else {
      const time = state.clock.elapsedTime + parseInt(mob.id.slice(0,4), 16);
      const wanderDir = new THREE.Vector3(Math.sin(time * 0.2), 0, Math.cos(time * 0.2)).normalize();
      currentPos.add(wanderDir.multiplyScalar(delta));
    }

    if (direction.lengthSq() > 0.001) {
      meshRef.current.rotation.y = Math.atan2(direction.x, direction.z);
    }

    // Walking bob animation
    const bob = Math.sin(state.clock.elapsedTime * 10) * 0.05;
    meshRef.current.position.set(currentPos.x, currentPos.y + bob, currentPos.z);
    
    if (state.clock.oldTime % 20 === 0) {
      updateMobPos(mob.id, [currentPos.x, currentPos.y, currentPos.z]);
    }
  });

  return (
    <group ref={meshRef} position={mob.pos}>
      {/* Hitbox metadata */}
      <mesh userData={{ isMob: true, mobId: mob.id }}>
        {mob.type === 'spider' ? <boxGeometry args={[1.4, 0.6, 1.4]} /> : 
         mob.type === 'chicken' ? <boxGeometry args={[0.5, 0.5, 0.5]} /> : 
         <boxGeometry args={[0.9, 1.9, 0.9]} />}
        <meshStandardMaterial color={MOB_COLORS[mob.type]} />
      </mesh>
      
      {/* Eyes */}
      <mesh position={[0.2, 0.7, 0.46]}><boxGeometry args={[0.1, 0.1, 0.05]} /><meshBasicMaterial color={isHostile ? 'red' : 'black'} /></mesh>
      <mesh position={[-0.2, 0.7, 0.46]}><boxGeometry args={[0.1, 0.1, 0.05]} /><meshBasicMaterial color={isHostile ? 'red' : 'black'} /></mesh>
      
      {/* Health Bar (Minimal) */}
      <mesh position={[0, 1.2, 0]}>
        <planeGeometry args={[0.8 * (mob.health / mob.maxHealth), 0.05]} />
        <meshBasicMaterial color="red" />
      </mesh>
    </group>
  );
};

export const Mobs: React.FC<{ playerPos: THREE.Vector3 }> = ({ playerPos }) => {
  const mobs = useStore((state) => state.mobs);
  return <>{mobs.map((mob) => <MobModel key={mob.id} mob={mob} playerPos={playerPos} />)}</>;
};
