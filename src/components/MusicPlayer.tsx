import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: "SEQ_01: NEURAL_DECAY",
    artist: "UNIT_734",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/glitch1/200/200?grayscale"
  },
  {
    id: 2,
    title: "SEQ_02: DATA_CORRUPTION",
    artist: "NULL_POINTER",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/glitch2/200/200?grayscale"
  },
  {
    id: 3,
    title: "SEQ_03: SYSTEM_OVERRIDE",
    artist: "ROOT_ACCESS",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/glitch3/200/200?grayscale"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => console.error("Playback failed:", e));
    }
  }, [currentTrackIndex, isPlaying]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      }
      setIsPlaying(!isPlaying);
    }
  };

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnded = () => {
    nextTrack();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="flex flex-col h-full font-terminal">
      <div className="flex items-center justify-between border-b-4 border-[#ff00ff] pb-4 mb-6">
        <h2 className="text-2xl font-pixel text-[#ff00ff]">AUDIO_SUBSYS</h2>
        <div className="text-[#00ffff] animate-pulse text-xl">
          {isPlaying ? '[ACTIVE]' : '[STANDBY]'}
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {/* Album Art */}
        <div className="relative w-full aspect-square mb-6 border-4 border-[#00ffff] bg-black overflow-hidden group">
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title}
            className={`w-full h-full object-cover mix-blend-luminosity opacity-80 ${isPlaying ? 'screen-tear' : ''}`}
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-[#ff00ff] mix-blend-color opacity-30" />
          
          {/* Equalizer animation overlay when playing */}
          {isPlaying && (
            <div className="absolute bottom-0 left-0 w-full flex items-end gap-1 h-16 p-2 bg-black/60">
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i} 
                  className="flex-1 bg-[#00ffff]"
                  style={{ 
                    height: `${Math.random() * 100}%`,
                    animation: `glitch-anim ${0.2 + Math.random()}s infinite alternate`
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Track Info */}
        <div className="mb-6 border-l-4 border-[#ff00ff] pl-4">
          <h3 className="text-xl font-pixel text-white mb-3 uppercase leading-tight">
            {currentTrack.title}
          </h3>
          <p className="text-xl text-[#00ffff] uppercase">AUTHORITY: {currentTrack.artist}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8 cursor-pointer bg-black border-2 border-[#00ffff] h-8 relative" onClick={handleProgressClick}>
          <div 
            className="absolute top-0 left-0 h-full bg-[#ff00ff]"
            style={{ width: `${progress}%` }}
          />
          <div className="absolute inset-0 flex items-center justify-center text-sm font-pixel mix-blend-difference text-white pointer-events-none">
            {Math.round(progress)}%
          </div>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-3 gap-2 mb-8">
          <button 
            onClick={prevTrack}
            className="py-4 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black flex justify-center items-center transition-none"
          >
            <SkipBack size={28} />
          </button>
          
          <button 
            onClick={togglePlay}
            className="py-4 bg-black border-2 border-[#ff00ff] text-[#ff00ff] hover:bg-[#ff00ff] hover:text-black flex justify-center items-center transition-none"
          >
            {isPlaying ? <Pause size={28} /> : <Play size={28} />}
          </button>
          
          <button 
            onClick={nextTrack}
            className="py-4 bg-black border-2 border-[#00ffff] text-[#00ffff] hover:bg-[#00ffff] hover:text-black flex justify-center items-center transition-none"
          >
            <SkipForward size={28} />
          </button>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-4 border-t-2 border-[#00ffff]/30 pt-6">
          <button onClick={() => setIsMuted(!isMuted)} className="text-[#ff00ff] hover:text-white">
            {isMuted || volume === 0 ? <VolumeX size={28} /> : <Volume2 size={28} />}
          </button>
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="flex-1 h-3 bg-black border-2 border-[#00ffff] appearance-none cursor-pointer accent-[#ff00ff]"
          />
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnded}
      />
    </div>
  );
}
