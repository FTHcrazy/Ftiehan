import { useEffect } from "react";
import { useReader } from "@/context/readerContext";
import { throttle } from "@/utils";
import {
  READER_SCROLL_EVENT,
  type ReaderScrollDetail,
} from "@/events/readerEvents";

type GlobalMaskRef = React.MutableRefObject<HTMLDivElement | null>;

export function useMainListener(globalMaskRef: GlobalMaskRef) {
  const getReaderState = useReader.getState;

  useEffect(() => {
    const toggleHideMode = () => {
      const { isHide, setIsHide } = getReaderState();
      const mask = globalMaskRef.current;
      if (!mask) return;

      setIsHide(!isHide);
      const isVisible = getComputedStyle(mask).visibility !== "hidden";
      mask.style.visibility = isVisible ? "hidden" : "visible";
    };

    const rawHandleKeyDown = (event: KeyboardEvent) => {
      // 如果焦点在输入框中，忽略快捷键
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.isContentEditable)
      ) {
        return;
      }

      const { settings, currentChapterIndex, currentToc, vscode, isHide } =
        getReaderState();

      const hashPath = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      const currentPath = hashPath || window.location.pathname;
      const key = event.key.toLowerCase();

      const {
        prevKey,
        nextKey,
        scrollDownKey,
        scrollUpKey,
        hideKey,
        scrollAmount,
      } = settings;

      // 切换章节的辅助函数
      const requestChapter = (index: number) => {
        const chapters = currentToc?.chapters;
        if (!chapters || !chapters[index]) return;

        const chapter = chapters[index];
        const nextOffset = chapters[index + 1]?.offset;

        vscode.postMessage({
          type: "readChapter",
          fileName: currentToc!.fileName,
          offset: chapter.offset,
          nextOffset,
          chapterIndex: index,
        });
      };

      if (isHide && key !== hideKey) {
        return;
      }

      if (
        key === prevKey &&
        (currentPath === "/reader" || currentPath === "/toc")
      ) {
        event.preventDefault();
        if (currentChapterIndex > 0) {
          requestChapter(currentChapterIndex - 1);
        }
      } else if (
        key === nextKey &&
        (currentPath === "/reader" || currentPath === "/toc")
      ) {
        event.preventDefault();
        const maxIndex = (currentToc?.chapters?.length ?? 1) - 1;
        if (currentChapterIndex < maxIndex) {
          requestChapter(currentChapterIndex + 1);
        }
      } else if (key === scrollUpKey && currentPath === "/reader") {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent<ReaderScrollDetail>(READER_SCROLL_EVENT, {
            detail: { direction: "up", amount: scrollAmount },
          }),
        );
      } else if (key === scrollDownKey && currentPath === "/reader") {
        event.preventDefault();
        window.dispatchEvent(
          new CustomEvent<ReaderScrollDetail>(READER_SCROLL_EVENT, {
            detail: { direction: "down", amount: scrollAmount },
          }),
        );
      } else if (key === hideKey) {
        event.preventDefault();
        toggleHideMode();
      }
    };

    const rawHandleContextMenu = (event: MouseEvent) => {
      const { settings } = getReaderState();

      if (!settings.singleHandMode) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      toggleHideMode();
    };

    const handleKeyDown = throttle(rawHandleKeyDown, 120);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("contextmenu", rawHandleContextMenu, {
      capture: true,
    });

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("contextmenu", rawHandleContextMenu);
    };
  }, [globalMaskRef]);
}
