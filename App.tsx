import React, { useState, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import SunlightOverlay from './components/SunlightOverlay';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [waterTextVisible, setWaterTextVisible] = useState(false);
  const [isWindowPresent, setIsWindowPresent] = useState(true);
  const [waterSpilled, setWaterSpilled] = useState(false);
  
  // We need to access the reset function inside GameCanvas from the parent UI
  const resetGameRef = useRef<(() => void) | null>(null);
  const cleanWaterRef = useRef<(() => void) | null>(null);

  const handleStart = () => {
    setGameState(GameState.PLAYING);
  };

  const handleCheck = () => {
    setGameState(GameState.FAILED);
    setWaterTextVisible(false); // Hide hint if visible
  };

  const handleRevive = () => {
    // Resume to the state before the check. 
    setGameState(GameState.PLAYING);
  };

  const handleReset = () => {
    if (resetGameRef.current) {
      resetGameRef.current();
    }
    setWaterTextVisible(false);
    setWaterSpilled(false);
    setIsWindowPresent(true); // Bring back the window and light
  };

  const handleCleanWater = () => {
    if (cleanWaterRef.current) {
      cleanWaterRef.current();
    }
    setWaterSpilled(false);
  };

  const showWaterText = () => {
    setWaterTextVisible(true);
    setTimeout(() => setWaterTextVisible(false), 3000);
  };

  return (
    <div className="relative w-full h-screen overflow-hidden select-none">
      {/* Background Ambience - Controlled by window presence */}
      <SunlightOverlay isVisible={isWindowPresent} />

      {/* Game World */}
      <GameCanvas 
        gameState={gameState} 
        setGameState={setGameState}
        onShowWaterText={showWaterText}
        onResetRef={resetGameRef}
        onCleanWaterRef={cleanWaterRef}
        onWindowBreak={() => setIsWindowPresent(false)}
        onWaterSpilled={() => setWaterSpilled(true)}
      />

      {/* HUD & Overlays */}
      <UIOverlay 
        gameState={gameState}
        onStart={handleStart}
        onCheck={handleCheck}
        onReset={handleReset}
        onRevive={handleRevive}
        onCleanWater={handleCleanWater}
        waterTextVisible={waterTextVisible}
        waterSpilled={waterSpilled}
      />
    </div>
  );
};

export default App;