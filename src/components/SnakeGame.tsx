import React, { useState, useEffect, useCallback, useRef } from 'react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const INITIAL_SPEED = 100;

type Point = { x: number; y: number };

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  
  const directionRef = useRef(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setHasStarted(true);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && hasStarted) {
        setIsPaused(prev => !prev);
        return;
      }

      if (!hasStarted && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        setHasStarted(true);
      }

      const newDir = { ...directionRef.current };

      switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
          if (directionRef.current.y !== 1) { newDir.x = 0; newDir.y = -1; }
          break;
        case 'arrowdown':
        case 's':
          if (directionRef.current.y !== -1) { newDir.x = 0; newDir.y = 1; }
          break;
        case 'arrowleft':
        case 'a':
          if (directionRef.current.x !== 1) { newDir.x = -1; newDir.y = 0; }
          break;
        case 'arrowright':
        case 'd':
          if (directionRef.current.x !== -1) { newDir.x = 1; newDir.y = 0; }
          break;
      }

      directionRef.current = newDir;
      setDirection(newDir);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, hasStarted]);

  useEffect(() => {
    if (gameOver || isPaused || !hasStarted) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const newScore = s + 10;
            if (newScore > highScore) setHighScore(newScore);
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const currentSpeed = Math.max(40, INITIAL_SPEED - Math.floor(score / 50) * 5);
    const intervalId = setInterval(moveSnake, currentSpeed);

    return () => clearInterval(intervalId);
  }, [direction, food, gameOver, isPaused, hasStarted, score, highScore, generateFood]);

  return (
    <div className="flex flex-col items-center z-10 w-full max-w-2xl">
      {/* Score Board */}
      <div className="flex items-center justify-between w-full mb-6 bg-black border-4 border-[#00ffff] p-4">
        <div className="flex flex-col">
          <span className="text-sm text-[#ff00ff] font-pixel mb-2">DATA_COLLECTED</span>
          <span className="text-3xl text-white font-pixel">{score.toString().padStart(4, '0')}</span>
        </div>
        
        <div className="flex flex-col text-right">
          <span className="text-sm text-[#ff00ff] font-pixel mb-2">MAX_EFFICIENCY</span>
          <span className="text-3xl text-white font-pixel">{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board Container */}
      <div className="relative p-2 bg-[#ff00ff] w-full aspect-square max-w-[500px]">
        {/* The Grid */}
        <div 
          className="grid bg-black w-full h-full"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            
            const isSnake = snake.some(segment => segment.x === x && segment.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div 
                key={i} 
                className={`
                  w-full h-full border-[1px] border-[#00ffff]/20
                  ${isHead ? 'bg-[#ffffff]' : ''}
                  ${isSnake && !isHead ? 'bg-[#00ffff]' : ''}
                  ${isFood ? 'bg-[#ff00ff] animate-pulse' : ''}
                `}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {(!hasStarted || gameOver || isPaused) && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-4 border-[#ff00ff]">
            {gameOver ? (
              <div className="text-center screen-tear">
                <h2 className="text-3xl md:text-4xl font-pixel text-[#ff00ff] mb-4 glitch-text" data-text="FATAL_EXCEPTION">FATAL_EXCEPTION</h2>
                <p className="text-[#00ffff] mb-8 font-terminal text-2xl">SECTOR CORRUPTION DETECTED</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-4 bg-black border-4 border-[#00ffff] text-[#00ffff] font-pixel hover:bg-[#00ffff] hover:text-black transition-none uppercase text-sm"
                >
                  [ EXECUTE_REBOOT ]
                </button>
              </div>
            ) : !hasStarted ? (
              <div className="text-center">
                <h2 className="text-2xl font-pixel text-[#00ffff] mb-6 animate-pulse">AWAITING_INPUT</h2>
                <p className="text-[#ff00ff] font-terminal text-2xl">ENGAGE MANUAL OVERRIDE (W,A,S,D)</p>
              </div>
            ) : isPaused ? (
              <div className="text-center">
                <h2 className="text-3xl font-pixel text-[#ff00ff] mb-6">SYSTEM_HALTED</h2>
                <button 
                  onClick={() => setIsPaused(false)}
                  className="px-6 py-4 bg-black border-4 border-[#ff00ff] text-[#ff00ff] font-pixel hover:bg-[#ff00ff] hover:text-black transition-none uppercase text-sm"
                >
                  [ RESUME_PROCESS ]
                </button>
              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* Controls Hint */}
      <div className="mt-6 w-full flex justify-between text-[#00ffff] font-terminal text-xl uppercase border-t-2 border-[#00ffff]/50 pt-4">
        <span>INPUT: WASD / ARROWS</span>
        <span>HALT: SPACE</span>
      </div>
    </div>
  );
}
