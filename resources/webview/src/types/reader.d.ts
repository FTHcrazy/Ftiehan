type ReaderTheme = "auto" | "green" | "warm" | "dark" | "mi-eye";

type ReaderSettings = {
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
  prevKey: string;
  nextKey: string;
  scrollUpKey: string;
  scrollDownKey: string;
  hideKey: string;
  scrollAmount: number;
  theme: ReaderTheme;
  singleHandMode: boolean;
};

type BookItem = string;
type TocItem = { title: string; level?: number };
type Chapter = { title: string; offset: number };
