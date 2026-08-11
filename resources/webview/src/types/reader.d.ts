type ReaderSettings = {
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
};

type BookItem = string;
type TocItem = { title: string; level?: number };
type Chapter = { title: string; offset: number };