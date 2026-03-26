/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import MusicPlayer from './components/MusicPlayer';
import SnakeGame from './components/SnakeGame';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-[#00ffff] flex flex-col md:flex-row font-terminal selection:bg-[#ff00ff] selection:text-black relative overflow-hidden">
      <div className="scanlines"></div>
      <div className="static-noise"></div>
      
      {/* Main Game Area */}
      <main className="flex-1 flex flex-col items-center justify-center p-4 relative z-10 border-r-4 border-[#ff00ff] screen-tear">
        <div className="absolute top-4 left-4 text-xs font-pixel text-[#ff00ff] animate-pulse">
          REC // 0x00A4F
        </div>
        
        <h1 
          className="text-3xl md:text-5xl font-pixel mb-8 text-white glitch-text uppercase" 
          data-text="SYS.CORE // OROBOROS"
        >
          SYS.CORE // OROBOROS
        </h1>
        
        <SnakeGame />
      </main>

      {/* Sidebar Music Player */}
      <aside className="w-full md:w-96 bg-black border-t-4 md:border-t-0 md:border-l-4 border-[#00ffff] p-6 flex flex-col z-10 relative">
        <div className="absolute inset-0 bg-[#00ffff] opacity-5 pointer-events-none"></div>
        <MusicPlayer />
      </aside>
    </div>
  );
}
