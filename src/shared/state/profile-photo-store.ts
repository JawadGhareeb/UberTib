import { create } from 'zustand';
import { registerSessionStore } from '@/shared/state/session-stores';


type SelectedMediaFile = {
  uri: string;
  fileName: string;
  mimeType?: string;
  size?: number;
  width?: number;
  height?: number;
  source: MediaSource;
};

type MediaSource = 'camera' | 'gallery' | 'files';



type PhotoState = {
  photo: SelectedMediaFile | null;
  setPhoto: (value: SelectedMediaFile | null) => void;
};

/** Session-only photo preview: no backend upload/persistence is implied. */
export const useProfilePhoto = create<PhotoState>()((set) => ({
  photo: null,
  setPhoto: (photo) => set({ photo }),
}));

registerSessionStore(useProfilePhoto);
