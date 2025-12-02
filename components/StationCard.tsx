import React from 'react';
import { Station } from '../types';
import { Play, Music2, Trash2 } from 'lucide-react';

interface StationCardProps {
    station: Station;
    isPlaying: boolean;
    onPlay: (station: Station) => void;
    onDelete: (id: string) => void;
    onEdit: (station: Station) => void;
}

const StationCard: React.FC<StationCardProps> = ({ station, isPlaying, onPlay, onDelete, onEdit }) => {
    return (
        <div className={`group relative bg-white dark:bg-gray-800 rounded-xl overflow-hidden border transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/10 ${isPlaying ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'}`}>

            {/* Cover Image Area */}
            <div className="h-28 overflow-hidden relative bg-gray-100 dark:bg-gray-900">
                <img
                    src={station.logoUrl || "https://picsum.photos/300/200"}
                    alt={station.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 to-transparent"></div>

                {/* Play Overlay */}
                <div className={`absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    <button
                        onClick={() => onPlay(station)}
                        className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-lg transform transition-transform hover:scale-110 active:scale-95"
                    >
                        {isPlaying ? (
                            <div className="flex gap-1 h-5 items-end">
                                <div className="w-1 bg-white animate-[bounce_1s_infinite] h-3"></div>
                                <div className="w-1 bg-white animate-[bounce_1.2s_infinite] h-5"></div>
                                <div className="w-1 bg-white animate-[bounce_0.8s_infinite] h-4"></div>
                            </div>
                        ) : (
                            <Play size={28} fill="currentColor" className="ml-1" />
                        )}
                    </button>
                </div>

                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(station); }}
                        className="p-1.5 bg-indigo-500/80 hover:bg-indigo-600 rounded-full text-white shadow-sm backdrop-blur-sm"
                        title="Editar"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(station.id); }}
                        className="p-1.5 bg-red-500/80 hover:bg-red-600 rounded-full text-white shadow-sm backdrop-blur-sm"
                        title="Remover"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-3">
                <div className="flex items-start justify-between mb-1">
                    <div>
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 mb-1 border border-indigo-200 dark:border-indigo-500/20">
                            {station.genre || 'Geral'}
                        </span>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white leading-tight truncate pr-2">{station.name}</h3>
                    </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 min-h-[2rem]">
                    {station.description || "Sem descrição disponível."}
                </p>
            </div>
        </div>
    );
};

export default StationCard;