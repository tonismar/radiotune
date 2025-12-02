import React, { useState } from 'react';
import { Station, NewStationInput } from '../types';
import { Image as ImageIcon, Plus, X, Pencil } from 'lucide-react';

interface AddStationProps {
    onAdd: (station: NewStationInput) => void;
    onClose: () => void;
    initialData?: Station;
}

const AddStation: React.FC<AddStationProps> = ({ onAdd, onClose, initialData }) => {
    const [formData, setFormData] = useState<NewStationInput>({
        name: initialData?.name || '',
        streamUrl: initialData?.streamUrl || '',
        logoUrl: initialData?.logoUrl || '',
        description: initialData?.description || '',
        genre: initialData?.genre || ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.streamUrl) {
            alert("Nome e URL da Stream são obrigatórios!");
            return;
        }
        onAdd(formData);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-2xl w-full max-w-2xl overflow-hidden transition-colors duration-300">
                <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            {initialData ? <Pencil className="text-indigo-500" /> : <Plus className="text-indigo-500" />}
                            {initialData ? 'Editar Rádio' : 'Cadastrar Nova Rádio'}
                        </h2>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{initialData ? 'Atualize os dados da estação.' : 'Insira os dados da stream de áudio.'}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 max-h-[80vh] overflow-y-auto">
                    <form onSubmit={handleSubmit} className="space-y-6">

                        {/* Name & Genre Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Nome da Estação</label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Ex: Rádio Rock FM"
                                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Gênero</label>
                                <input
                                    type="text"
                                    name="genre"
                                    value={formData.genre}
                                    onChange={handleChange}
                                    placeholder="Ex: Rock, Jazz, Notícias"
                                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-colors"
                                />
                            </div>
                        </div>

                        {/* Stream URL */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">URL da Stream (MP3/AAC/M3U8)</label>
                            <input
                                type="url"
                                name="streamUrl"
                                value={formData.streamUrl}
                                onChange={handleChange}
                                placeholder="https://stream.example.com/radio.mp3"
                                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-sm transition-colors"
                            />
                            <p className="text-xs text-gray-500 mt-1">A URL deve ser um link direto para o áudio (Icecast, Shoutcast, etc).</p>
                        </div>

                        {/* Logo Section */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Logotipo</label>
                            <div className="flex gap-4 items-start">
                                <div className="flex-1">
                                    <input
                                        type="url"
                                        name="logoUrl"
                                        value={formData.logoUrl}
                                        onChange={handleChange}
                                        placeholder="https://example.com/logo.png"
                                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm mb-2 transition-colors"
                                    />
                                </div>
                                <div className="w-24 h-24 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden shrink-0 transition-colors">
                                    {formData.logoUrl ? (
                                        <img src={formData.logoUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xs text-gray-400 dark:text-gray-600 text-center p-2">Sem imagem</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex justify-between">
                                <span>Descrição</span>
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none transition-colors"
                            ></textarea>
                        </div>

                        <div className="pt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-3 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="px-6 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/20 transition-all transform hover:translate-y-[-1px]"
                            >
                                {initialData ? 'Salvar Alterações' : 'Salvar Rádio'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddStation;