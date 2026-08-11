import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import HeaderMenu from "@/components/HeaderMenu";
import "./index.scss";

export default function BookshelfPage() {
  const navigate = useNavigate();
  const { vscode, books } = useReader();

  const openBook = (fileName: string) => {
    navigate(`/toc`);
    vscode?.postMessage({ type: "openBook", fileName });
  };

  return (
    <div className="home">
      <HeaderMenu />
      <h3>我的书架</h3>

      <ul className="book-list">
        {books.map((book) => (
          <li key={book} onClick={() => openBook(book)}>
            {book}
          </li>
        ))}
      </ul>
      {books.length === 0 && <div className="empty">暂无书籍，点击上方新增</div>}
    </div>
  );
}
