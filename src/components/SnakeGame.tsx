import { useState, useEffect, useRef, useCallback } from 'react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const CELL_SIZE = 20; // 20x20 pixels per cell (logical)
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 }; // up
const BASE_SPEED = 150;

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState(0);

  const directionRef = useRef(direction);
  
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = useCallback((currentSnake: Point[]): Point => {
    let newFood: Point;
    let isOccupied = true;
    while (isOccupied) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      isOccupied = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
    }
    return newFood!;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreChange(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      const { x, y } = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          if (y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          if (y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          if (x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          if (x === 0) setDirection({ x: 1, y: 0 });
          break;
        case ' ':
          // Don't prevent default on space generically to allow button clicks,
          // but you might want to if the canvas is focused. We'll simply toggle pause.
          if (document.activeElement?.tagName !== 'BUTTON') {
             e.preventDefault();
          }
          setIsPaused(p => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  // Game Loop
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    // Increase speed slightly as score goes up
    const currentSpeed = Math.max(50, BASE_SPEED - Math.floor(score / 50) * 10);
    const interval = setInterval(moveSnake, currentSpeed);

    return () => clearInterval(interval);
  }, [gameOver, isPaused, food, score, onScoreChange, generateFood]);

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#0f172a'; // slate-900
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw Grid
    ctx.strokeStyle = '#1e293b'; // slate-800
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_SIZE; i += CELL_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_SIZE, i);
      ctx.stroke();
    }

    // Draw Food with glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ec4899'; // pink-500
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(
      food.x * CELL_SIZE + CELL_SIZE / 2,
      food.y * CELL_SIZE + CELL_SIZE / 2,
      CELL_SIZE / 2.5,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0; // reset

    // Draw Snake
    snake.forEach((segment, index) => {
      // Head has different color/glow
      const isHead = index === 0;
      
      ctx.fillStyle = isHead ? '#22d3ee' : '#06b6d4'; // cyan-400 / cyan-500
      
      if (isHead) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#22d3ee';
      } else {
        ctx.shadowBlur = 0;
      }
      
      // Make it slightly smaller than cell to see grid/gaps
      const pad = 1;
      ctx.fillRect(
        segment.x * CELL_SIZE + pad,
        segment.y * CELL_SIZE + pad,
        CELL_SIZE - pad * 2,
        CELL_SIZE - pad * 2
      );
    });
    ctx.shadowBlur = 0; // ensure reset
  }, [snake, food]);

  return (
    <div className="relative group">
      {/* Neon Border Glow */}
      <div className={`absolute -inset-1 rounded-sm blur transition-all duration-500 opacity-70 group-hover:opacity-100 ${gameOver ? 'bg-red-500' : 'bg-cyan-500'}`}></div>
      
      <div className="relative bg-slate-900 ring-1 ring-slate-800 p-1">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="rounded-sm block w-full aspect-square max-w-[400px] object-contain"
        />

        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in zoom-in duration-300">
            <h2 className="text-3xl font-black tracking-widest text-red-500 mb-2 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]">GAME OVER</h2>
            <p className="text-slate-300 mb-6 font-mono text-sm">FINAL SCORE: {score}</p>
            <button
              onClick={resetGame}
              className="px-6 py-2 bg-transparent border border-red-500 text-red-500 hover:bg-red-500/20 font-bold uppercase tracking-wider text-sm rounded shadow-[0_0_15px_rgba(239,68,68,0.2)] transition-all"
            >
              Play Again
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
            <h2 className="text-2xl font-bold tracking-widest text-cyan-400 animate-pulse uppercase">Paused</h2>
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="absolute -bottom-8 left-0 right-0 text-center">
        <p className="text-xs font-mono text-slate-500 uppercase tracking-widest">
          WASD/Arrows to move • Space to pause
        </p>
      </div>
    </div>
  );
}
