export interface Station {
  id: string;
  name: string;
  streamUrl: string;
  logoUrl: string;
  description: string;
  genre: string;
  addedAt: number;
}

export type NewStationInput = Omit<Station, 'id' | 'addedAt'>;

export interface AudioState {
  isPlaying: boolean;
  volume: number;
  isLoading: boolean;
  error: string | null;
}