import React, { useEffect, useRef, useCallback } from 'react';
import Matter from 'matter-js';
import { GameState } from '../types';

interface GameCanvasProps {
  gameState: GameState;
  setGameState: (state: GameState) => void;
  onShowWaterText: () => void;
  onResetRef: React.MutableRefObject<(() => void) | null>;
  onCleanWaterRef: React.MutableRefObject<(() => void) | null>;
  onWindowBreak: () => void;
  onWaterSpilled: () => void;
}

// Constants defined outside component to be stable across renders
const LABELS = {
  BOTTLE_LEFT: 'bottle-left',
  BOTTLE_MID: 'bottle-mid',
  BOTTLE_RIGHT: 'bottle-right',
  WATER_PUDDLE: 'water-puddle',
  TABLE: 'table',
  CHAIR: 'chair',
  BOOKSHELF: 'bookshelf',
  BOOK: 'book',
  JACKET: 'jacket',
  HOOK: 'hook',
  BROOM: 'broom',
  PENCIL: 'pencil',
  WALL: 'wall',
  WINDOW: 'window',
  SHARD: 'shard'
};

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, setGameState, onShowWaterText, onResetRef, onCleanWaterRef, onWindowBreak, onWaterSpilled }) => {
  const sceneRef = useRef<HTMLDivElement>(null);
  const liquidCanvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const renderRef = useRef<Matter.Render | null>(null);
  const runnerRef = useRef<Matter.Runner | null>(null);
  const isPausedRef = useRef(false);

  // Refs for callbacks to access latest values in event listeners without re-triggering effects
  const onShowWaterTextRef = useRef(onShowWaterText);
  const onWindowBreakRef = useRef(onWindowBreak);
  const onWaterSpilledRef = useRef(onWaterSpilled);

  useEffect(() => {
    onShowWaterTextRef.current = onShowWaterText;
  }, [onShowWaterText]);

  useEffect(() => {
    onWindowBreakRef.current = onWindowBreak;
  }, [onWindowBreak]);

  useEffect(() => {
    onWaterSpilledRef.current = onWaterSpilled;
  }, [onWaterSpilled]);

  const spawnShards = (x: number, y: number, color: string, count: number, engine: Matter.Engine) => {
    const shards = [];
    for (let i = 0; i < count; i++) {
        const sides = Math.floor(Math.random() * 3) + 3;
        const size = Math.random() * 8 + 2;
        const poly = Matter.Bodies.polygon(
            x + (Math.random() - 0.5) * 40,
            y + (Math.random() - 0.5) * 60,
            sides, 
            size, 
            {
                label: LABELS.SHARD,
                friction: 0.1,
                restitution: 0.2,
                density: 0.002,
                render: { 
                  fillStyle: color,
                  strokeStyle: 'rgba(255,255,255,0.3)',
                  lineWidth: 1,
                  opacity: 0.8
                },
                angle: Math.random() * Math.PI
            }
        );
        Matter.Body.setVelocity(poly, { x: (Math.random() - 0.5) * 15, y: (Math.random() - 0.5) * 15 });
        Matter.Body.setAngularVelocity(poly, (Math.random() - 0.5) * 0.5);
        shards.push(poly);
    }
    Matter.World.add(engine.world, shards);
  };

  const spawnWater = (x: number, y: number, engine: Matter.Engine) => {
    const particleCount = 100; 
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(Matter.Bodies.circle(x + (Math.random() - 0.5) * 40, y + (Math.random() - 0.5) * 20, 3.5, {
        label: LABELS.WATER_PUDDLE,
        friction: 0.001,
        restitution: 0.1,
        frictionAir: 0.02,
        density: 0.01,
        render: {
          visible: false 
        }
      }));
    }
    if (onWaterSpilledRef.current) onWaterSpilledRef.current();
    Matter.World.add(engine.world, particles);
  };

  const setupWorld = useCallback((engine: Matter.Engine) => {
    const world = engine.world;
    Matter.World.clear(world, false);
    Matter.Engine.clear(engine);

    const width = window.innerWidth;
    const height = window.innerHeight;

    // --- Static World (Walls/Floor) ---
    const floor = Matter.Bodies.rectangle(width / 2, height + 50, width, 100, { 
      isStatic: true,
      render: { fillStyle: '#1a1a1a' },
      label: LABELS.WALL
    });
    
    const leftWall = Matter.Bodies.rectangle(-50, height / 2, 100, height, { 
      isStatic: true, 
      label: LABELS.WALL 
    });
    
    const rightWall = Matter.Bodies.rectangle(width + 50, height / 2, 100, height, { 
      isStatic: true,
      label: LABELS.WALL
    });

    // Window 
    const windowFrame = Matter.Bodies.rectangle(width * 0.8, height * 0.25, 140, 180, {
      isStatic: true,
      label: LABELS.WINDOW,
      render: {
        fillStyle: 'rgba(224, 247, 250, 0.2)',
        strokeStyle: '#546E7A',
        lineWidth: 8
      }
    });

    // --- Furniture ---
    
    // Table 
    const tableX = width * 0.4;
    const tableY = height - 150;
    
    const tableTop = Matter.Bodies.rectangle(tableX, tableY, 280, 12, {
      render: { fillStyle: '#5D4037' }
    });
    const legLeft = Matter.Bodies.rectangle(tableX - 110, tableY + 60, 12, 120, {
      render: { fillStyle: '#4E342E' }
    });
    const legRight = Matter.Bodies.rectangle(tableX + 110, tableY + 60, 12, 120, {
      render: { fillStyle: '#4E342E' }
    });
    
    const table = Matter.Body.create({
      parts: [tableTop, legLeft, legRight],
      label: LABELS.TABLE,
      friction: 0.6,
      restitution: 0.0,
      density: 0.05
    });

    // Chair
    const chairX = width * 0.7;
    const chairY = height - 100;
    const chairSeat = Matter.Bodies.rectangle(chairX, chairY, 70, 10, { render: { fillStyle: '#6D4C41' } });
    const chairBack = Matter.Bodies.rectangle(chairX + 30, chairY - 35, 10, 80, { render: { fillStyle: '#5D4037' } });
    const chairLeg1 = Matter.Bodies.rectangle(chairX - 25, chairY + 30, 8, 60, { render: { fillStyle: '#4E342E' } });
    const chairLeg2 = Matter.Bodies.rectangle(chairX + 25, chairY + 30, 8, 60, { render: { fillStyle: '#4E342E' } });
    
    const chair = Matter.Body.create({
      parts: [chairSeat, chairBack, chairLeg1, chairLeg2],
      label: LABELS.CHAIR,
      friction: 0.6,
      density: 0.02
    });

    // --- Items ---

    // Bookshelves and Books
    const bookshelfElements: Matter.Body[] = [];
    const shelfColors = ['#3E2723', '#4E342E'];
    const bookColors = ['#5D4037', '#795548', '#8D6E63', '#A1887F', '#3E2723'];

    for (let i = 0; i < 2; i++) {
      const bx = width * 0.15 + (i * 120);
      const by = height - 80;
      
      // Main frame (separate body)
      const frame = Matter.Bodies.rectangle(bx, by, 80, 120, { 
        label: LABELS.BOOKSHELF,
        render: { fillStyle: shelfColors[i % shelfColors.length] },
        chamfer: { radius: 4 },
        friction: 0.8,
        density: 0.05
      });
      
      // Shelves (separate bodies)
      const shelf1 = Matter.Bodies.rectangle(bx, by - 10, 70, 6, { 
        label: LABELS.BOOKSHELF,
        render: { fillStyle: '#2D1B18' },
        friction: 0.8
      });
      const shelf2 = Matter.Bodies.rectangle(bx, by + 35, 70, 6, { 
        label: LABELS.BOOKSHELF,
        render: { fillStyle: '#2D1B18' },
        friction: 0.8
      });

      bookshelfElements.push(frame, shelf1, shelf2);
      
      // Books on shelf 1 (separate bodies)
      for (let j = 0; j < 4; j++) {
        bookshelfElements.push(Matter.Bodies.rectangle(bx - 25 + (j * 16), by - 35, 12, 35, {
          label: LABELS.BOOK,
          render: { fillStyle: bookColors[j % bookColors.length] },
          friction: 0.8,
          restitution: 0.1
        }));
      }
      
      // Books on shelf 2 (separate bodies)
      for (let j = 0; j < 3; j++) {
        bookshelfElements.push(Matter.Bodies.rectangle(bx - 20 + (j * 20), by + 10, 14, 32, {
          label: LABELS.BOOK,
          render: { fillStyle: bookColors[(j + 2) % bookColors.length] },
          angle: j === 2 ? 0.2 : 0,
          friction: 0.8,
          restitution: 0.1
        }));
      }
    }

    // Broom
    const broomHandle = Matter.Bodies.rectangle(width * 0.85, height - 140, 6, 160, { render: { fillStyle: '#8D6E63' } });
    const broomHead = Matter.Bodies.rectangle(width * 0.85, height - 60, 36, 25, { 
      render: { fillStyle: '#5D4037' },
      chamfer: { radius: 4 }
    });
    const broom = Matter.Body.create({
      parts: [broomHandle, broomHead],
      label: LABELS.BROOM,
      angle: -0.15,
      friction: 0.7
    });

    // Jacket (Realistic Coat Shape)
    const jX = width * 0.12;
    const jY = height * 0.35;
    
    // Shoulders
    const jacketTop = Matter.Bodies.rectangle(jX, jY, 50, 15, { 
      render: { fillStyle: '#4E342E' }, // Dark leather color
      chamfer: { radius: 8 } 
    });
    
    // Coat Body (Flared)
    const jacketBodyPart = Matter.Bodies.trapezoid(jX, jY + 50, 50, 90, -0.1, { 
      render: { fillStyle: '#3E2723' },
      chamfer: { radius: 2 }
    });

    // Sleeves
    const sleeveL = Matter.Bodies.rectangle(jX - 26, jY + 30, 16, 70, { 
      render: { fillStyle: '#4E342E' },
      chamfer: { radius: 4 },
      angle: 0.15 
    });
    const sleeveR = Matter.Bodies.rectangle(jX + 26, jY + 30, 16, 70, { 
      render: { fillStyle: '#4E342E' },
      chamfer: { radius: 4 },
      angle: -0.15
    });

    // Collar detail
    const collar = Matter.Bodies.rectangle(jX, jY - 10, 24, 12, {
        render: { fillStyle: '#5D4037' },
        chamfer: { radius: 2 }
    });
    
    const jacketBody = Matter.Body.create({
      parts: [jacketTop, jacketBodyPart, sleeveL, sleeveR, collar],
      label: LABELS.JACKET,
      friction: 0.5,
      density: 0.05
    });

    // Hook
    const hook = Matter.Bodies.circle(jX, height * 0.29, 6, { 
      isStatic: true, 
      render: { visible: true, fillStyle: '#B0BEC5', strokeStyle: '#78909C', lineWidth: 2 }, 
      label: LABELS.HOOK 
    });
    
    const jacketConstraint = Matter.Constraint.create({
      bodyA: hook,
      bodyB: jacketBody,
      pointA: { x: 0, y: 0 },
      pointB: { x: 0, y: -45 },
      stiffness: 0.1,
      damping: 0.1,
      length: 2,
      render: { visible: false } 
    });

    // Pencil
    const pencilBody = Matter.Bodies.rectangle(tableX + 60, tableY - 10, 40, 6, {
      render: { fillStyle: '#FFB300' }
    });
    const pencilTip = Matter.Bodies.polygon(tableX + 82, tableY - 10, 3, 5, {
      render: { fillStyle: '#333' }
    });
    const pencil = Matter.Body.create({
      parts: [pencilBody, pencilTip],
      label: LABELS.PENCIL,
      angle: 0.1
    });

    // Bottles
    const createBottle = (x: number, label: string) => {
      const bottleWidth = 24;
      const bottleHeight = 44;
      const glass = Matter.Bodies.trapezoid(x, tableY - 30, bottleWidth, bottleHeight, 0.2, {
        render: { 
          fillStyle: 'rgba(255, 255, 255, 0.2)',
          strokeStyle: 'rgba(255, 255, 255, 0.5)',
          lineWidth: 1
        }
      });
      
      const liquidHeight = 25;
      const liquid = Matter.Bodies.trapezoid(x, tableY - 30 + (bottleHeight - liquidHeight)/2, bottleWidth - 4, liquidHeight, 0.2, {
        render: { 
          fillStyle: 'rgba(79, 195, 247, 0.6)', 
          strokeStyle: 'transparent'
        }
      });

      return Matter.Body.create({
        parts: [liquid, glass],
        label: label,
        friction: 0.3,
        restitution: 0.1
      });
    };

    const bottle1 = createBottle(tableX - 50, LABELS.BOTTLE_LEFT);
    const bottle2 = createBottle(tableX, LABELS.BOTTLE_MID);
    const bottle3 = createBottle(tableX + 50, LABELS.BOTTLE_RIGHT);

    Matter.World.add(world, [
      floor, leftWall, rightWall, windowFrame,
      table, chair, ...bookshelfElements, broom,
      hook, jacketBody, jacketConstraint,
      pencil,
      bottle1, bottle2, bottle3
    ]);

  }, []);

  // Setup Engine and Render Loop
  useEffect(() => {
    const engine = Matter.Engine.create();
    
    // Main Renderer
    const render = Matter.Render.create({
      element: sceneRef.current!,
      engine: engine,
      options: {
        width: window.innerWidth,
        height: window.innerHeight,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio
      }
    });

    engineRef.current = engine;
    renderRef.current = render;
    
    setupWorld(engine);

    const mouse = Matter.Mouse.create(render.canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: {
        stiffness: 0.2,
        render: { visible: false }
      }
    });
    
    mouse.element.removeEventListener("mousewheel", (mouse as any).mousewheel);
    mouse.element.removeEventListener("DOMMouseScroll", (mouse as any).mousewheel);

    Matter.World.add(engine.world, mouseConstraint);

    const handleAfterUpdate = () => {
        if (!liquidCanvasRef.current) return;
        const ctx = liquidCanvasRef.current.getContext('2d');
        if (!ctx) return;

        const width = window.innerWidth;
        const height = window.innerHeight;

        if (liquidCanvasRef.current.width !== width || liquidCanvasRef.current.height !== height) {
            liquidCanvasRef.current.width = width;
            liquidCanvasRef.current.height = height;
        }

        ctx.clearRect(0, 0, width, height);
        
        ctx.fillStyle = '#4FC3F7'; 
        const bodies = Matter.Composite.allBodies(engine.world);
        
        ctx.beginPath();
        for (let i = 0; i < bodies.length; i++) {
            if (bodies[i].label === LABELS.WATER_PUDDLE) {
                const pos = bodies[i].position;
                ctx.moveTo(pos.x, pos.y);
                ctx.arc(pos.x, pos.y, 8, 0, 2 * Math.PI);
            }
        }
        ctx.fill();
    };

    Matter.Events.on(engine, 'afterUpdate', handleAfterUpdate);

    const handleCollision = (event: Matter.IEventCollision<Matter.Engine>) => {
      event.pairs.forEach((pair) => {
        const { bodyA, bodyB } = pair;
        
        const checkAndBreak = (body: Matter.Body, other: Matter.Body) => {
          const label = body.parent.label || body.label;
          const isBottle = label === LABELS.BOTTLE_LEFT || label === LABELS.BOTTLE_MID || label === LABELS.BOTTLE_RIGHT;
          
          if (isBottle && other.label === LABELS.WALL) {
            // If the bottle hits the floor/wall with enough speed, it breaks
            if (body.speed > 2.5) {
              const parent = body.parent;
              // Check if the body is still in the world before removing
              if (Matter.Composite.allBodies(engine.world).includes(parent)) {
                spawnWater(parent.position.x, parent.position.y, engine);
                spawnShards(parent.position.x, parent.position.y, 'rgba(200, 230, 255, 0.4)', 8, engine);
                Matter.World.remove(engine.world, parent);
              }
            }
          }
        };

        checkAndBreak(bodyA, bodyB);
        checkAndBreak(bodyB, bodyA);
      });
    };

    Matter.Events.on(engine, 'collisionStart', handleCollision);

    Matter.Events.on(mouseConstraint, 'mousedown', (event) => {
      if (isPausedRef.current) return;

      const mousePosition = event.mouse.position;
      const bodies = Matter.Query.point(Matter.Composite.allBodies(engine.world), mousePosition);

      if (bodies.length > 0) {
        const clickedBody = bodies[0];
        const parent = clickedBody.parent; 
        const label = parent.label || clickedBody.label;

        if (label === LABELS.WALL) return; 

        if (label === LABELS.WINDOW) {
            spawnShards(parent.position.x, parent.position.y, 'rgba(200, 220, 230, 0.6)', 15, engine);
            Matter.World.remove(engine.world, parent);
            if (onWindowBreakRef.current) onWindowBreakRef.current();
            return;
        }

        if (label === LABELS.WATER_PUDDLE) {
            if (onShowWaterTextRef.current) onShowWaterTextRef.current();
            return;
        }

        if (label === LABELS.HOOK) {
            Matter.World.remove(engine.world, parent);
            const constraints = Matter.Composite.allConstraints(engine.world);
            const hookConstraint = constraints.find(c => c.bodyA === parent || c.bodyB === parent);
            if (hookConstraint) {
                Matter.World.remove(engine.world, hookConstraint);
            }
            return;
        }

        const isBottle = label === LABELS.BOTTLE_LEFT || label === LABELS.BOTTLE_MID || label === LABELS.BOTTLE_RIGHT;
        if (isBottle) {
          Matter.World.remove(engine.world, parent);
          return;
        }

        Matter.World.remove(engine.world, parent);
      }
    });

    const runner = Matter.Runner.create();
    runnerRef.current = runner;
    Matter.Runner.run(runner, engine);
    Matter.Render.run(render);

    return () => {
      Matter.Render.stop(render);
      Matter.Runner.stop(runner);
      Matter.Events.off(engine, 'afterUpdate', handleAfterUpdate);
      if (render.canvas) render.canvas.remove();
    };
  }, [setupWorld]);

  useEffect(() => {
    if (gameState === GameState.FAILED) {
      isPausedRef.current = true;
      if (runnerRef.current) runnerRef.current.enabled = false; 
    } else if (gameState === GameState.PLAYING) {
      isPausedRef.current = false;
      if (runnerRef.current) runnerRef.current.enabled = true;
    }
  }, [gameState]);

  useEffect(() => {
    onCleanWaterRef.current = () => {
      if (engineRef.current) {
        const bodies = Matter.Composite.allBodies(engineRef.current.world);
        const waterBodies = bodies.filter(b => b.label === LABELS.WATER_PUDDLE);
        Matter.World.remove(engineRef.current.world, waterBodies);
      }
    };
  }, [onCleanWaterRef]);

  useEffect(() => {
    onResetRef.current = () => {
      if (engineRef.current) {
        setupWorld(engineRef.current);
        setGameState(GameState.PLAYING);
      }
    };
  }, [setupWorld, setGameState, onResetRef]);


  return (
    <>
      <div 
        ref={sceneRef} 
        className="absolute inset-0 z-0 bg-neutral-900"
        style={{
          background: 'radial-gradient(circle at 80% 20%, #3e3e3e 0%, #111 80%)'
        }}
      />
      <canvas 
        ref={liquidCanvasRef}
        className="absolute inset-0 z-10 pointer-events-none opacity-80"
        style={{ filter: 'url(#liquid-filter)' }}
      />
    </>
  );
};

export default GameCanvas;