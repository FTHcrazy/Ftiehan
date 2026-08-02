import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import Tabs from "@/components/Tabs";

export default function BookshelfPage() {
  const navigate = useNavigate();
  const { vscode, books } = useReader();

  const openBook = (fileName: string) => {
    navigate(`/toc`);
    vscode?.postMessage({ type: "openBook", fileName });
  };

  return (
    <div className="app">
      <Tabs
        onAddBook={() =>
          vscode?.postMessage({
            type: "addBook",
          })
        }
        onRefresh={() =>
          vscode?.postMessage({
            type: "refresh",
          })
        }
        onSettings={() => navigate(`/settings`)}
      />

      <h3>我的书架</h3>

      <ul>
        {books.map((book) => (
          <li key={book} onClick={() => openBook(book)}>
            {book}
          </li>
        ))}
      </ul>
    </div>
  );
}
