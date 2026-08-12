export const READER_SCROLL_EVENT = "reader:scroll";
export const READER_NAV_EVENT = "reader:nav";
export const READER_LOADING_EVENT = "reader:loading";

export interface ReaderLoadingDetail {
  loading: boolean;
}
export interface ReaderNavDetail {
  navTo: string;
}

export interface ReaderScrollDetail {
  direction: "up" | "down";
  amount?: number; // 可选，允许页面自定义步长
}
