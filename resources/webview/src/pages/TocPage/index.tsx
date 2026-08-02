import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";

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
        <button onClick={() => navigate("/")}>返回书架</button>

        <span>{currentToc?.bookTitle}</span>
      </div>

      <ul className="toc-list">
        {currentToc?.toc.map((item, index) => (
          <li key={index} onClick={() => requestChapter(index)}>
            {item.title}
          </li>
        ))}
      </ul>
    </div>
  );
}
