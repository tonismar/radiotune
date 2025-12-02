import React, { useEffect, useRef, useState } from 'react';
import { Station, AudioState } from '../types';
import { Play, Pause, Volume2, VolumeX, AlertCircle, Radio } from 'lucide-react';

interface PlayerProps {
  currentStation: Station | null;
  audioState: AudioState;
  setAudioState: React.Dispatch<React.SetStateAction<AudioState>>;
}

const Player: React.FC<PlayerProps> = ({ currentStation, audioState, setAudioState }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [visualizerBars, setVisualizerBars] = useState<number[]>(new Array(20).fill(10));

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = audioState.volume;
    }
  }, [audioState.volume]);

  // Sync audioState with actual audio events
  const handleAudioEvent = (type: string) => {
    if (!audioRef.current) return;

    switch (type) {
      case 'playing':
        setAudioState(prev => ({ ...prev, isPlaying: true, isLoading: false }));
        break;
      case 'pause':
        setAudioState(prev => ({ ...prev, isPlaying: false }));
        break;
      case 'waiting':
      case 'loadstart':
        setAudioState(prev => ({ ...prev, isLoading: true }));
        break;
      case 'error':
        setAudioState(prev => ({
          ...prev,
          isLoading: false,
          isPlaying: false,
          error: "Erro na reprodução. Verifique sua conexão."
        }));
        break;
    }
  };

  // Effect to handle external state changes (e.g. from StationCard)
  useEffect(() => {
    if (!audioRef.current) return;

    if (audioState.isPlaying && audioRef.current.paused && currentStation) {
      audioRef.current.play().catch(e => console.error("Play failed", e));
    } else if (!audioState.isPlaying && !audioRef.current.paused) {
      audioRef.current.pause();
    }
  }, [audioState.isPlaying, currentStation]);

  useEffect(() => {
    if (currentStation && audioRef.current) {
      // Reset state for new station
      setAudioState(prev => ({ ...prev, isLoading: true, error: null }));

      audioRef.current.src = currentStation.streamUrl;
      audioRef.current.load();

      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Autoplay prevented or failed:", error);
          setAudioState(prev => ({ ...prev, isLoading: false, isPlaying: false }));
        });
      }
    } else {
      setAudioState(prev => ({ ...prev, isPlaying: false }));
    }
  }, [currentStation?.id]); // Only re-run if ID changes

  const togglePlay = () => {
    if (!audioRef.current || !currentStation) return;

    if (audioState.isPlaying) {
      audioRef.current.pause();
      // State update will happen via 'pause' event
    } else {
      audioRef.current.play().catch(e => console.error(e));
      // State update will happen via 'playing' event
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setAudioState(prev => ({ ...prev, volume: newVol }));
  };

  // Fake visualizer effect
  useEffect(() => {
    if (!audioState.isPlaying) {
      setVisualizerBars(new Array(20).fill(5));
      return;
    }
    const interval = setInterval(() => {
      setVisualizerBars(prev => prev.map(() => Math.random() * 24 + 4));
    }, 100);
    return () => clearInterval(interval);
  }, [audioState.isPlaying]);

  if (!currentStation) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 h-24 flex items-center justify-center text-gray-500 dark:text-gray-400 transition-colors duration-300">
        <p>Selecione uma estação para ouvir</p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 p-4 shadow-2xl z-50 transition-colors duration-300">
      {/* Hidden Audio Element */}
      <audio
        ref={audioRef}
        onPlay={() => handleAudioEvent('playing')}
        onPlaying={() => handleAudioEvent('playing')}
        onPause={() => handleAudioEvent('pause')}
        onWaiting={() => handleAudioEvent('waiting')}
        onLoadStart={() => handleAudioEvent('loadstart')}
        onError={() => handleAudioEvent('error')}
      />

      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 h-full">

        {/* Station Info */}
        <div className="flex items-center gap-3 w-full md:w-1/3 overflow-hidden">
          <img
            src={currentStation.logoUrl || "https://picsum.photos/64/64"}
            alt="Logo"
            className="w-16 h-16 rounded-lg object-cover shadow-md bg-gray-100 dark:bg-gray-800"
          />
          <div className="overflow-hidden">
            <h3 className="font-bold text-gray-900 dark:text-white truncate">{currentStation.name}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{currentStation.genre}</p>
            {audioState.error && (
              <p className="text-xs text-red-400 flex items-center gap-1 mt-1">
                <AlertCircle size={12} /> {audioState.error}
              </p>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="flex items-center gap-6">
            <button
              onClick={togglePlay}
              disabled={audioState.isLoading}
              className={`p-3 md:p-4 rounded-full text-white transition-all transform hover:scale-105 active:scale-95 ${audioState.isLoading ? 'bg-gray-400 dark:bg-gray-700 cursor-wait' : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/30'}`}
            >
              {audioState.isLoading ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : audioState.isPlaying ? (
                <Pause size={24} fill="currentColor" />
              ) : (
                <Play size={24} fill="currentColor" className="ml-1" />
              )}
            </button>
          </div>

          {/* Visualizer */}
          <div className="flex items-end justify-center gap-[2px] h-8 mt-2 opacity-70">
            {visualizerBars.map((h, i) => (
              <div
                key={i}
                className="w-1 bg-indigo-400 rounded-t-sm visualizer-bar"
                style={{ height: `${h}px` }}
              ></div>
            ))}
          </div>
        </div>

        {/* Volume - Hidden on small mobile */}
        <div className="hidden md:flex items-center justify-end gap-3 w-1/3">
          <button onClick={() => setAudioState(prev => ({ ...prev, volume: prev.volume === 0 ? 0.5 : 0 }))} className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
            {audioState.volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={audioState.volume}
            onChange={handleVolumeChange}
            className="w-24 h-1 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex items-center gap-2 px-3 py-1 rounded bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors">
            <div className={`w-2 h-2 rounded-full ${audioState.isPlaying && !audioState.isLoading ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-xs uppercase font-bold tracking-wider text-gray-500 dark:text-gray-400">
              {audioState.isPlaying ? 'AO VIVO' : 'OFFLINE'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Player;