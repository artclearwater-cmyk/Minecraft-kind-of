
import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Sky, Stars } from '@react-three/drei';
import { VoxelWorld } from './components/VoxelWorld';
import { Player } from './components/Player';
import { UI } from './components/UI';
import { useStore } from './store';

const App: React.FC = () => {
  const time = useStore((state) => state.time);
  
  // Convert time to 0-1 range for the sky component
  // 6000 is dawn, 12000 is noon, 18000 is dusk, 0 is midnight
  const skyAzimuth = (time / 24000) * 360;
  const isNight = time > 13000 && time < 23000;

  return (
    <div className="relative w-screen h-screen">
      <Canvas shadows camera={{ fov: 45 }}>
        <Sky 
          sunPosition={[
            Math.sin((time / 24000) * Math.PI * 2) * 100,
            Math.cos((time / 24000) * Math.PI * 2) * 100,
            100
          ]}
          turbidity={0.5}
          rayleigh={0.1}
          mieCoefficient={0.005}
          mieDirectionalG={0.8}
        />
        
        {isNight && (
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        )}
        
        <Suspense fallback={null}>
          <VoxelWorld />
          <Player />
        </Suspense>
      </Canvas>
      
      <UI />
      
      <div className="fixed top-4 left-4 bg-black/60 text-white p-3 rounded-lg border border-white/10 pointer-events-none">
        <h1 className="font-bold text-lg mb-1">Gemini Block World</h1>
        <p className="text-xs text-white/60">Click anywhere to begin exploration</p>
      </div>
    </div>
  );
};

export default App;
