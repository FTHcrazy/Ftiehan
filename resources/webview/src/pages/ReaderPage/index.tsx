import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import "./index.scss";

export default function ReaderPage() {
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);

  const { vscode, currentToc, content, currentChapterIndex } = useReader();

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [currentChapterIndex]);

  const requestChapter = (index: number) => {
    if (!currentToc?.chapters?.[index]) return;

    const chapter = currentToc.chapters[index];

    vscode?.postMessage({
      type: "readChapter",
      fileName: currentToc.fileName,
      offset: chapter.offset,
      nextOffset: currentToc.chapters[index + 1]?.offset,
      chapterIndex: index,
    });
  };

  return (
    <div className="reader-page">
      <div className="reader-header">
        <button onClick={() => navigate(-1)}>返回</button>

        <span>{currentToc?.bookTitle}</span>
      </div>

      {!content ? (
        currentToc?.chapters?.length && currentToc?.chapters?.length > 1 ? (
          <div className="chapter-nav">
            <button
              disabled={currentChapterIndex <= 0}
              onClick={() => requestChapter(currentChapterIndex - 1)}
            >
              上一章
            </button>

            <button
              disabled={currentChapterIndex >= currentToc.chapters.length - 1}
              onClick={() => requestChapter(currentChapterIndex + 1)}
            >
              下一章
            </button>
          </div>
        ) : null
      ) : (
        <div className="reader-content" ref={contentRef}>
          {content.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}

          {currentToc?.chapters?.length && currentToc?.chapters?.length > 1 && (
            <div className="chapter-nav">
              <button
                disabled={currentChapterIndex <= 0}
                onClick={() => requestChapter(currentChapterIndex - 1)}
              >
                上一章
              </button>

              <button
                disabled={currentChapterIndex >= currentToc.chapters.length - 1}
                onClick={() => requestChapter(currentChapterIndex + 1)}
              >
                下一章
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
