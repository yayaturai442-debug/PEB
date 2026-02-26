import React, { useEffect, useState } from 'react';

interface SunlightOverlayProps {
  isVisible: boolean;
}

const SunlightOverlay: React.FC<SunlightOverlayProps> = ({ isVisible }) => {
  const [dustParticles, setDustParticles] = useState<Array<{id: number, left: string, top: string, size: string, duration: string}>>([]);

  // Initialize dust
  useEffect(() => {
    const particles = Array.from({ length: 40 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: `${Math.random() * 4 + 2}px`, // Slightly larger for clickability
      duration: `${Math.random() * 15 + 10}s`,
    }));
    setDustParticles(particles);
  }, []);

  // Reset dust when light comes back (optional, but good for game reset)
  useEffect(() => {
    if (isVisible) {
      // Ensure we have dust if it was all clicked away? 
      // The prompt implies a reset button resets everything. 
      // The parent handles full reset. Here we just ensure if visible turns true, we show whatever state we have.
      // If we want fresh dust on every reset/light enable, we could regenerate here.
      // Let's keep state persistence unless manually reset, or regeneration on mount is enough.
    }
  }, [isVisible]);

  const handleDustClick = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Prevent clicking through to game canvas if possible (though this is an overlay)
    setDustParticles(prev => prev.filter(p => p.id !== id));
  };

  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none">
      {/* Sunbeam shape */}
      <div 
        className="absolute top-[-20%] right-[-10%] w-[80%] h-[150%] sunbeam transform -translate-x-10 rotate-[-25deg]"
        style={{ filter: 'blur(30px)', opacity: 0.6 }}
      />
      
      {/* Dust */}
      {dustParticles.map((p) => (
        <div
          key={p.id}
          className="dust-particle cursor-pointer hover:scale-150 transition-transform"
          onClick={(e) => handleDustClick(e, p.id)}
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDuration: p.duration,
            pointerEvents: 'auto', // Enable clicking
          }}
        />
      ))}
    </div>
  );
};

export default SunlightOverlay;