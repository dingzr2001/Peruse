import { create } from 'zustand';
import { DEFAULT_PDF_SCALE } from '@/config/constants';

type PdfState = {
  filePath: string | null;
  currentPage: number;
  totalPages: number;
  scale: number;
};

type PdfActions = {
  setFilePath: (path: string) => void;
  setCurrentPage: (page: number) => void;
  setTotalPages: (total: number) => void;
  setScale: (scale: number) => void;
  reset: () => void;
};

const initialState: PdfState = {
  filePath: null,
  currentPage: 1,
  totalPages: 0,
  scale: DEFAULT_PDF_SCALE,
};

export const usePdfStore = create<PdfState & PdfActions>((set) => ({
  ...initialState,
  setFilePath: (path) => {
    set({ filePath: path, currentPage: 1 });
  },
  setCurrentPage: (page) => {
    set({ currentPage: page });
  },
  setTotalPages: (total) => {
    set({ totalPages: total });
  },
  setScale: (scale) => {
    set({ scale });
  },
  reset: () => {
    set(initialState);
  },
}));
