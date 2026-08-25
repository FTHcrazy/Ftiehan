import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import {
  READER_SCROLL_EVENT,
  type ReaderScrollDetail,
} from "@/events/readerEvents";
import { BackIcon, SettingIcon } from "@/components";
import "./index.scss";

export default function ReaderPage() {
  const navigate = useNavigate();
  const contentRef = useRef<HTMLDivElement>(null);

  const { vscode, currentToc, content, currentChapterIndex, settings } =
    useReader();

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [currentChapterIndex]);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      const detail = (e as CustomEvent<ReaderScrollDetail>).detail;
      const { amount = 120, direction } = detail;
      if (contentRef.current) {
        let base = 1;

        if (direction === "up") {
          base = -1;
        }
        contentRef.current.scrollBy({
          top: base * amount,
          behavior: "smooth",
        });
      }
    };
    window.addEventListener(READER_SCROLL_EVENT, handleScroll);

    return () => {
      window.removeEventListener(READER_SCROLL_EVENT, handleScroll);
    };
  }, []);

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

  const singleHandMode = Boolean(settings.singleHandMode);

  const handleContentMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!singleHandMode || event.button !== 0 || !content) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;

    if (ratio < 0.2 && currentChapterIndex > 0) {
      requestChapter(currentChapterIndex - 1);
      return;
    }

    if (ratio > 0.8) {
      const maxIndex = (currentToc?.chapters?.length ?? 1) - 1;
      if (currentChapterIndex < maxIndex) {
        requestChapter(currentChapterIndex + 1);
      }
    }
  };

  return (
    <div className="reader-page">
      <div className="reader-header">
        <div className="btn" onClick={() => navigate(-1)}>
          <BackIcon className="svg-container" />
        </div>

        <span>{currentToc?.toc?.[currentChapterIndex]?.title}</span>
        <div className="btn" onClick={() => navigate("/settings")}>
          <SettingIcon className="svg-container" />
        </div>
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
        <div
          className="reader-content"
          ref={contentRef}
          onMouseDown={handleContentMouseDown}
        >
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
