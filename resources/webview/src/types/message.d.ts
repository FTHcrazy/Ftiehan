type MessageFromExtension =
  | { type: "bookList"; books: BookItem[] }
  | { type: "settings"; settings: ReaderSettings }
  | {
      type: "toc";
      bookTitle: string;
      toc: TocItem[];
      fileName: string;
      chapters?: Chapter[];
      lastRead?: number;
    }
  | { type: "chapterContent"; content: string; chapterIndex: number }
  | { type: "bookError"; error: string };

type MessageToExtension =
  | { type: "init" }
  | { type: "addBook" }
  | { type: "refresh" }
  | { type: "saveSettings"; settings: ReaderSettings }
  | { type: "openBook"; fileName: string }
  | {
      type: "readChapter";
      fileName: string;
      offset: number;
      nextOffset?: number;
      chapterIndex: number;
    };
