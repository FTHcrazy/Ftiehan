import { createContext, useContext, useEffect, useMemo, useState } from "react";

interface ReaderState {
  books: BookItem[];

  settings: ReaderSettings;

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

const defaultSettings: ReaderSettings = {
  fontSize: 14,
  lineHeight: 1.8,
  paragraphSpacing: 12,
};

const ReaderContext = createContext<ReaderState | null>(null);

export  function ReaderProvider({ children }: { children: React.ReactNode }) {
  const vscode = useMemo(() => window.acquireVsCodeApi?.(), []);

  const [books, setBooks] = useState<string[]>([]);

  const [settings, setSettings] = useState(defaultSettings);

  const [currentToc, setCurrentToc] = useState(null);

  const [content, setContent] = useState("");

  const [currentChapterIndex, setCurrentChapterIndex] = useState(-1);

  useEffect(() => {
    function receive(event: MessageEvent) {
      const msg = event.data;

      switch (msg.type) {
        case "bookList":
          setBooks(msg.books);

          break;

        case "saveSettings":
          setSettings({
            ...defaultSettings,
            ...msg.settings,
          });

          break;

        case "toc":
          setCurrentToc(msg);

          break;

        case "chapterContent":
          setContent(msg.content);

          setCurrentChapterIndex(msg.chapterIndex);

          break;
      }
    }

    window.addEventListener("message", receive);

    vscode?.postMessage({
      type: "init",
    });

    return () => {
      window.removeEventListener("message", receive);
    };
  }, []);

  return (
    <ReaderContext.Provider
      value={{
        vscode,

        books,
        settings,

        currentToc,

        content,

        currentChapterIndex,
      }}
    >
      {children}
    </ReaderContext.Provider>
  );
}

export function useReader() {
  const ctx = useContext(ReaderContext);

  if (!ctx) {
    throw new Error("useReader must inside ReaderProvider");
  }

  return ctx;
}

export default ReaderProvider;
