
import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import { Vector3 } from 'three';
import { useKeyboard } from '../hooks/useKeyboard';
import { useStore } from '../store';

const JUMP_FORCE = 4.5;
const SPEED = 5;
const PLAYER_HEIGHT = 1.7;

export const Player: React.FC = () => {
  const { camera } = useThree();
  const keyboard = useKeyboard();
  const { 
    voxels, tickTime, updateStats, hunger, health, 
    isInventoryOpen, setInventoryOpen, activeSlot, setActiveSlot 
  } = useStore();
  
  const velocity = useRef([0, 0, 0]);
  const position = useRef([0, 10, 5]);

  // Handle slot selection and inventory toggle
  useEffect(() => {
    if (keyboard.inventory) setInventoryOpen(!isInventoryOpen);
    
    const slots = ['slot1', 'slot2', 'slot3', 'slot4', 'slot5', 'slot6', 'slot7', 'slot8', 'slot9'];
    slots.forEach((key, index) => {
      if ((keyboard as any)[key]) setActiveSlot(index);
    });
  }, [keyboard.inventory, keyboard.slot1, keyboard.slot2, keyboard.slot3, keyboard.slot4, keyboard.slot5, keyboard.slot6, keyboard.slot7, keyboard.slot8, keyboard.slot9]);

  useFrame((state, delta) => {
    tickTime(delta);
    if (isInventoryOpen) return; // Freeze movement when inventory is open

    // Stats updates
    if (Math.random() < 0.005) updateStats(0, -0.1);
    if (hunger > 90 && health < 100 && Math.random() < 0.01) updateStats(0.5, 0);

    camera.position.set(position.current[0], position.current[1], position.current[2]);

    const direction = new Vector3();
    const frontVector = new Vector3(0, 0, Number(keyboard.moveBackward) - Number(keyboard.moveForward));
    const sideVector = new Vector3(Number(keyboard.moveLeft) - Number(keyboard.moveRight), 0, 0);

    direction.subVectors(frontVector, sideVector).normalize().multiplyScalar(SPEED).applyEuler(camera.rotation);

    velocity.current[1] -= 12 * delta;
    
    const px = Math.round(position.current[0]);
    const pz = Math.round(position.current[2]);
    let groundY = -100;
    voxels.forEach(v => {
      if (Math.round(v.pos[0]) === px && Math.round(v.pos[2]) === pz) {
        if (v.pos[1] > groundY && v.pos[1] < position.current[1] - 0.5) groundY = v.pos[1];
      }
    });

    const surfaceY = groundY + PLAYER_HEIGHT;
    const isOnGround = position.current[1] <= surfaceY + 0.1;

    if (isOnGround) {
      if (velocity.current[1] < 0) velocity.current[1] = 0;
      position.current[1] = Math.max(position.current[1], surfaceY);
    }
    if (keyboard.jump && isOnGround) velocity.current[1] = JUMP_FORCE;

    position.current[0] += direction.x * delta;
    position.current[1] += velocity.current[1] * delta;
    position.current[2] += direction.z * delta;

    if (position.current[1] < -20) {
      position.current = [0, 10, 0];
      velocity.current = [0, 0, 0];
      updateStats(-20, 0);
    }
  });

  return !isInventoryOpen ? <PointerLockControls /> : null;
};
