import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import { Virtuoso } from "react-virtuoso";
import "./index.scss";
import { BackIcon, RegionIcon } from "@/components";

const Footer = () => <div className="footer">到底啦~</div>;

export default function TocPage() {
  const navigate = useNavigate();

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

  return (
    <div id="readerView">
      <div className="reader-header">
        <div className="btn" onClick={() => navigate("/")}>
          <BackIcon className="svg-container" />
        </div>

        <span>{currentToc?.bookTitle}</span>
      </div>

      <div className="toc-list ">
        <Virtuoso
          style={{ height: "100%" }}
          increaseViewportBy={200}
          initialTopMostItemIndex={currentToc?.lastRead || 0}
          data={currentToc?.toc}
          components={{ Footer: Footer }}
          itemContent={(index, item) => (
            <div
              key={index}
              className={`toc-item`}
              onClick={() => requestChapter(index)}
            >
              {item.title}
              {currentToc?.lastRead === index && (
                <RegionIcon className="last-read" />
              )}
            </div>
          )}
        />
      </div>
    </div>
  );
}
