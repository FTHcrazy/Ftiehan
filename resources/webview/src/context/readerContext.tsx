import { useEffect, useMemo } from "react";
import { create } from "zustand";

import {
  READER_NAV_EVENT,
  READER_LOADING_EVENT,
  type ReaderNavDetail,
  type ReaderLoadingDetail,
} from "@/events/readerEvents";

interface ReaderStoreState {
  books: BookItem[];
  settings: ReaderSettings;
  isHide: boolean;
  currentToc: {
    bookTitle: string;
    toc: TocItem[];
    fileName: string;
    chapters?: Chapter[];
    lastRead?: number;
  } | null;
  currentChapterIndex: number;
  content: string;
  vscode: any;
}

interface ReaderStoreActions {
  setBooks: (books: BookItem[]) => void;
  setSettings: (settings: Partial<ReaderSettings>) => void;
  setCurrentToc: (currentToc: ReaderStoreState["currentToc"]) => void;
  setCurrentChapterIndex: (currentChapterIndex: number) => void;
  setContent: (content: string) => void;
  setVscode: (vscode: any) => void;
  setIsHide: (isHide: boolean) => void;
}

type ReaderStore = ReaderStoreState & ReaderStoreActions;

const defaultSettings: ReaderSettings = {
  fontSize: 14,
  lineHeight: 1.8,
  paragraphSpacing: 12,
  prevKey: "a",
  nextKey: "d",
  scrollUpKey: "w",
  scrollDownKey: "s",
  hideKey: "q",
  scrollAmount: 120,
  theme: "auto",
  singleHandMode: false,
};

export const useReader = create<ReaderStore>((set) => ({
  books: [],
  settings: defaultSettings,
  currentToc: null,
  currentChapterIndex: -1,
  content: "",
  vscode: null,
  isHide: false,
  setBooks: (books) => set({ books }),
  setSettings: (settings) =>
    set({ settings: { ...defaultSettings, ...settings } }),
  setCurrentToc: (currentToc) => set({ currentToc }),
  setCurrentChapterIndex: (currentChapterIndex) => set({ currentChapterIndex }),
  setContent: (content) => set({ content }),
  setVscode: (vscode) => set({ vscode }),
  setIsHide: (isHide) => set({ isHide }),
}));

export function ReaderProvider({ children }: { children: React.ReactNode }) {
  const vscode = useMemo(() => window.acquireVsCodeApi?.(), []);

  const setVscode = useReader((state) => state.setVscode);
  const setBooks = useReader((state) => state.setBooks);
  const setSettings = useReader((state) => state.setSettings);
  const setCurrentToc = useReader((state) => state.setCurrentToc);
  const setContent = useReader((state) => state.setContent);
  const setCurrentChapterIndex = useReader(
    (state) => state.setCurrentChapterIndex,
  );

  useEffect(() => {
    function receive(event: MessageEvent) {
      const msg: MessageFromExtension = event.data;

      switch (msg.type) {
        case "bookList":
          setBooks(msg.books);
          break;

        case "updateSettings":
          const {
            fontSize = 14,
            lineHeight = 1.8,
            theme = "auto",
          } = msg.settings as ReaderSettings;

          document.documentElement.style.setProperty(
            "--reader-font-size",
            fontSize + "px",
          );
          document.documentElement.style.setProperty(
            "--reader-line-height",
            String(lineHeight),
          );
          document.documentElement.setAttribute(
            "data-theme",
            ["auto", "green", "warm", "dark", "mi-eye"].includes(theme)
              ? theme
              : "auto",
          );
          setSettings(msg.settings);
          break;

        case "toc":
          setCurrentToc(msg);
          window.dispatchEvent(
            new CustomEvent<ReaderNavDetail>(READER_NAV_EVENT, {
              detail: {
                navTo: "/toc",
              },
            }),
          );
          window.dispatchEvent(
            new CustomEvent<ReaderLoadingDetail>(READER_LOADING_EVENT, {
              detail: { loading: false },
            }),
          );
          break;

        case "chapterContent":
          setContent(msg.content);
          setCurrentChapterIndex(msg.chapterIndex);
          if (typeof msg.lastRead === "number") {
            useReader.setState((prev) =>
              prev.currentToc
                ? {
                    currentToc: {
                      ...prev.currentToc,
                      lastRead: msg.lastRead,
                    },
                  }
                : {},
            );
          }
          break;
      }
    }

    window.addEventListener("message", receive);

    if (vscode) {
      setVscode(vscode);
      vscode.postMessage({ type: "init" });
    }

    return () => {
      window.removeEventListener("message", receive);
    };
  }, [
    vscode,
    setVscode,
    setBooks,
    setSettings,
    setCurrentToc,
    setContent,
    setCurrentChapterIndex,
  ]);

  return <>{children}</>;
}

export default ReaderProvider;
