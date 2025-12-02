import React, { useState, useEffect } from 'react';
import { Station, NewStationInput, AudioState } from './types';
import Player from './components/Player';
import AddStation from './components/AddStation';
import StationCard from './components/StationCard';
import { Radio, Plus, Search, Github, Signal, AlertTriangle, Volume2, Sun, Moon } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid'; // Since I can't use real libraries without install, I'll simulate UUID or use a simple random string.
// Note: Since I can't install 'uuid' in this simulated env easily without package.json control, I'll write a simple generator.

// Simple ID generator replacement
const generateId = () => Math.random().toString(36).substr(2, 9);

const DEFAULT_STATIONS: Station[] = [];

const App: React.FC = () => {
  const [stations, setStations] = useState<Station[]>(() => {
    const saved = localStorage.getItem('radiotune_stations');
    return saved ? JSON.parse(saved) : DEFAULT_STATIONS;
  });

  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<Station | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [audioState, setAudioState] = useState<AudioState>({
    isPlaying: false,
    volume: 0.8,
    isLoading: false,
    error: null
  });

  const [audioAllowed, setAudioAllowed] = useState(true);

  useEffect(() => {
    const checkAudio = async () => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContext) {
          const ctx = new AudioContext();
          if (ctx.state === 'suspended') {
            setAudioAllowed(false);
          }
          ctx.close();
        }
      } catch (e) {
        console.error("Audio check failed", e);
      }
    };
    checkAudio();
  }, []);

  const handleEnableAudio = () => {
    setAudioAllowed(true);
    // Create a dummy context to resume and unlock audio
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      const ctx = new AudioContext();
      ctx.resume().then(() => ctx.close());
    }
  };

  // Theme State
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') as 'light' | 'dark' || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    localStorage.setItem('radiotune_stations', JSON.stringify(stations));
  }, [stations]);

  const handleAddStation = (input: NewStationInput) => {
    if (editingStation) {
      setStations(prev => prev.map(s => s.id === editingStation.id ? { ...s, ...input } : s));
      setEditingStation(null);
    } else {
      const newStation: Station = {
        ...input,
        id: generateId(),
        addedAt: Date.now()
      };
      setStations(prev => [newStation, ...prev]);
    }
    setIsAddModalOpen(false);
  };

  const handleEditStation = (station: Station) => {
    setEditingStation(station);
    setIsAddModalOpen(true);
  };

  const handleDeleteStation = (id: string) => {
    if (confirm('Tem certeza que deseja remover esta rádio?')) {
      setStations(prev => prev.filter(s => s.id !== id));
      if (currentStation?.id === id) {
        setCurrentStation(null);
        setAudioState(prev => ({ ...prev, isPlaying: false }));
      }
    }
  };

  const handlePlayStation = (station: Station) => {
    if (currentStation?.id === station.id) {
      // Toggle play/pause logic handled inside Player usually, but here we can just ensure state consistency
      if (audioState.isPlaying) {
        setAudioState(prev => ({ ...prev, isPlaying: false }));
        // Ideally Player component listens to this and pauses
      } else {
        setAudioState(prev => ({ ...prev, isPlaying: true }));
      }
    } else {
      setCurrentStation(station);
    }
  };

  const filteredStations = stations.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.genre.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white flex flex-col pb-24 transition-colors duration-300">
      {/* Audio Permission Banner */}
      {!audioAllowed && (
        <div className="bg-yellow-600 text-white px-4 py-3 flex items-center justify-between shadow-md relative z-50">
          <div className="flex items-center gap-3">
            <AlertTriangle size={20} />
            <span className="font-medium">O navegador pode bloquear a reprodução automática.</span>
          </div>
          <button
            onClick={handleEnableAudio}
            className="bg-white text-yellow-700 px-4 py-1.5 rounded-full text-sm font-bold hover:bg-gray-100 transition-colors"
          >
            Habilitar Áudio
          </button>
        </div>
      )}

      {/* Navbar */}
      <nav className="border-b border-gray-200 dark:border-gray-800 bg-white/95 dark:bg-gray-900/95 backdrop-blur sticky top-0 z-40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Radio className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-white dark:to-gray-400">
              RadioTune AI
            </span>
          </div>

          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="text"
                placeholder="Buscar rádio ou gênero..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title={theme === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              onClick={() => {
                setEditingStation(null);
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors shadow-lg shadow-indigo-600/20"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Adicionar Rádio</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* Mobile Search */}
        <div className="md:hidden mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Buscar rádio ou gênero..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
        </div>

        {/* Stats / Header */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Signal className="text-green-500" /> Estações Sintonizadas
          </h2>
          <span className="text-gray-400 text-sm">{filteredStations.length} estações</span>
        </div>

        {/* Grid */}
        {filteredStations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredStations.map(station => (
              <StationCard
                key={station.id}
                station={station}
                isPlaying={currentStation?.id === station.id && audioState.isPlaying}
                onPlay={handlePlayStation}
                onDelete={handleDeleteStation}
                onEdit={handleEditStation}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-gray-100 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-800 border-dashed">
            <Radio size={48} className="mx-auto text-gray-400 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300">Nenhuma rádio encontrada</h3>
            <p className="text-gray-500 mt-2">Tente buscar por outro termo ou adicione uma nova estação.</p>
            <button
              onClick={() => {
                setEditingStation(null);
                setIsAddModalOpen(true);
              }}
              className="mt-6 text-indigo-400 hover:text-indigo-300 font-medium"
            >
              + Adicionar nova rádio
            </button>
          </div>
        )}

      </main>

      {/* Footer Player */}
      <Player
        currentStation={currentStation}
        audioState={audioState}
        setAudioState={setAudioState}
      />

      {/* Modal */}
      {isAddModalOpen && (
        <AddStation
          onAdd={handleAddStation}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingStation(null);
          }}
          initialData={editingStation || undefined}
        />
      )}
    </div>
  );
};

export default App;