import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import { Virtuoso } from "react-virtuoso";
import type { VirtuosoHandle } from "react-virtuoso";
import "./index.scss";
import { useEffect, useMemo, useRef } from "react";

const Footer = () => <div className="footer">到底啦~</div>;

export default function TocPage() {
  const navigate = useNavigate();

  const virtuosoRef = useRef<VirtuosoHandle | null>(null);

  const isFirstScrollRef = useRef(false);

  const { currentToc, vscode } = useReader();

  const requestChapter = (index: number) => {
    if (!currentToc?.chapters?.[index]) {
      return;
    }

    const chapter = currentToc.chapters[index];

    vscode.postMessage({
      type: "readChapter",
      fileName: currentToc.fileName,
      offset: chapter.offset,
      nextOffset: currentToc.chapters[index + 1]?.offset,
      chapterIndex: index,
    });

    navigate("/reader");
  };

  useEffect(() => {
    let timer: number | null = setInterval(() => {
      if (
        !isFirstScrollRef.current &&
        typeof currentToc?.lastRead === "number" &&
        typeof virtuosoRef.current?.scrollToIndex === "function"
      ) {
        virtuosoRef.current?.scrollToIndex({ index: currentToc!.lastRead });
        timer && clearInterval(timer);
        timer = null;
      }
    }, 500);

    return () => {
      timer && clearInterval(timer);
    };
  }, []);

  return (
    <div id="readerView">
      <div className="reader-header">
        <button onClick={() => navigate("/")}>返回书架</button>

        <span>{currentToc?.bookTitle}</span>
      </div>

      <div className="toc-list ">
        <Virtuoso
          style={{ height: "100%" }}
          increaseViewportBy={200}
          data={currentToc?.toc}
          ref={virtuosoRef}
          components={{ Footer: Footer }}
          itemContent={(index, item) => (
            <div
              key={index}
              className={`toc-item ${currentToc?.lastRead === index ? " last-read" : ""}`}
              onClick={() => requestChapter(index)}
            >
              {item.title}
            </div>
          )}
        />
      </div>
    </div>
  );
}
