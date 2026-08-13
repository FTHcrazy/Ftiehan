import { useReader } from "@/context/readerContext";
import HeaderMenu from "@/components/HeaderMenu";
import {
  READER_LOADING_EVENT,
  type ReaderLoadingDetail,
} from "@/events/readerEvents";
import { BooksIcon } from "@/components";
import "./index.scss";

export default function BookshelfPage() {
  const { vscode, books } = useReader();

  const openBook = (fileName: string) => {
    window.dispatchEvent(
      new CustomEvent<ReaderLoadingDetail>(READER_LOADING_EVENT, {
        detail: { loading: true },
      }),
    );
    vscode?.postMessage({ type: "openBook", fileName });
  };

  return (
    <div className="home">
      <HeaderMenu />
      <div className="title">
        <BooksIcon className="svg-container" />
      </div>

      <div className="book-list">
        {books.map((book) => (
          <div className="item" key={book} onClick={() => openBook(book)}>
            {book}
          </div>
        ))}
      </div>
      {books.length === 0 && (
        <div className="empty">暂无书籍，点击上方新增</div>
      )}
    </div>
  );
}
