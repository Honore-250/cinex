import { create } from 'zustand';

export type DownloadStatus = 'queued' | 'downloading' | 'paused' | 'complete' | 'failed';

export interface Download {
  id: string;
  tmdbId: number;
  mediaType: 'movie' | 'tv';
  title: string;
  posterPath: string | null;
  progress: number;
  status: DownloadStatus;
  speed?: string;
  eta?: string;
}

interface DownloadStore {
  downloads: Download[];
  addDownload: (download: Omit<Download, 'progress' | 'status'>) => void;
  pauseDownload: (id: string) => void;
  resumeDownload: (id: string) => void;
  cancelDownload: (id: string) => void;
  removeDownload: (id: string) => void;
  _tick: () => void;
}

const SPEEDS = ['2.1 MB/s', '3.4 MB/s', '4.2 MB/s', '5.0 MB/s', '6.1 MB/s'];
const INCREMENT = 3.5; // % per tick
const TICK_MS = 400;

const mockDownloads: Download[] = [
  {
    id: 'movie-27205',
    tmdbId: 27205,
    mediaType: 'movie',
    title: 'Inception',
    posterPath: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    progress: 45,
    status: 'downloading',
    speed: '4.2 MB/s',
    eta: '12 mins left',
  },
  {
    id: 'movie-157336',
    tmdbId: 157336,
    mediaType: 'movie',
    title: 'Interstellar',
    posterPath: '/gEU2QlsUUHXjNpeVD807CqumF2.jpg',
    progress: 100,
    status: 'complete',
  },
  {
    id: 'movie-155',
    tmdbId: 155,
    mediaType: 'movie',
    title: 'The Dark Knight',
    posterPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    progress: 12,
    status: 'paused',
  },
];

export const useDownloadStore = create<DownloadStore>((set, get) => {
  const tick = () => {
    set((state) => {
      const downloads = state.downloads.map((d) => {
        if (d.status === 'queued') {
          const speed = SPEEDS[Math.floor(Math.random() * SPEEDS.length)];
          return { ...d, status: 'downloading' as DownloadStatus, speed, eta: 'Calculating...' };
        }
        if (d.status === 'downloading') {
          const newProgress = Math.min(100, d.progress + INCREMENT + Math.random() * 2);
          if (newProgress >= 100) {
            return { ...d, progress: 100, status: 'complete' as DownloadStatus, speed: undefined, eta: undefined };
          }
          const remaining = Math.ceil((100 - newProgress) / INCREMENT * TICK_MS / 1000);
          const eta = remaining > 60
            ? `${Math.ceil(remaining / 60)} mins left`
            : `${remaining}s left`;
          const speed = SPEEDS[Math.floor(Math.random() * SPEEDS.length)];
          return { ...d, progress: newProgress, speed, eta };
        }
        return d;
      });
      return { downloads };
    });
  };

  setInterval(tick, TICK_MS);

  return {
    downloads: mockDownloads,
    addDownload: (download) =>
      set((state) => ({
        downloads: [
          ...state.downloads,
          { ...download, progress: 0, status: 'queued' },
        ],
      })),
    pauseDownload: (id) =>
      set((state) => ({
        downloads: state.downloads.map((d) =>
          d.id === id ? { ...d, status: 'paused', speed: undefined, eta: undefined } : d
        ),
      })),
    resumeDownload: (id) =>
      set((state) => ({
        downloads: state.downloads.map((d) =>
          d.id === id ? { ...d, status: 'downloading', speed: 'Calculating...', eta: 'Calculating...' } : d
        ),
      })),
    cancelDownload: (id) =>
      set((state) => ({
        downloads: state.downloads.filter((d) => d.id !== id),
      })),
    removeDownload: (id) =>
      set((state) => ({
        downloads: state.downloads.filter((d) => d.id !== id),
      })),
    _tick: tick,
  };
});
