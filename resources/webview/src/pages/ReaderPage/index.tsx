import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useReader } from "@/context/readerContext";

export default function ReaderPage() {
  const { fileName } = useParams();
  const navigate = useNavigate();

  const { vscode, currentToc, content } = useReader();

  const [currentChapterIndex, setCurrentChapterIndex] = useState(-1);

  useEffect(() => {
    if (!fileName) return;

    vscode?.postMessage({
      type: "openBook",
      fileName: decodeURIComponent(fileName),
    });
  }, [fileName]);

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
        <button onClick={() => navigate("/")}>返回书架</button>

        <span>{currentToc?.bookTitle}</span>
      </div>

      {!content ? (
        <ul className="toc-list">
          {currentToc?.toc?.map((item: any, index: number) => (
            <li key={index} onClick={() => requestChapter(index)}>
              {item.title}
            </li>
          ))}
        </ul>
      ) : (
        <div className="reader-content">
          {content.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      )}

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
  );
}
