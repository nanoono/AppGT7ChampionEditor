export interface Driver {
  id: string;
  name: string;
  carModel: string;
  carImage: string; // URL
}

export interface Track {
  id: string;
  name: string;
  lengthKm: number;
  trackImage: string; // URL
}

export interface RacePosition {
  driverId: string;
  position: number;
  isNC?: boolean; // Not Classified (0 points)
  hasFastestLap?: boolean; // +1 Point
}

export interface RaceResult {
  trackId: string;
  positions: RacePosition[];
}

export interface Championship {
  id: string;
  name: string;
  driverIds: string[];
  trackIds: string[]; // Ordered list of tracks
  results: RaceResult[];
  status: 'active' | 'completed';
  createdAt: number;
}

export interface AppData {
  drivers: Driver[];
  tracks: Track[];
  championships: Championship[];
}

export const POINTS_SYSTEM = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]; // F1 Style top 10

export type ViewState = 'dashboard' | 'drivers' | 'tracks' | 'championships' | 'championship-detail' | 'create-championship';