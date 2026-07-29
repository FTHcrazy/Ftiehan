import React, { useEffect, useMemo, useState } from 'react';

type BookItem = string;
type TocItem = { title: string; level?: number };
type Chapter = { title: string; offset: number };

type MessageFromExtension =
  | { type: 'bookList'; books: BookItem[] }
  | { type: 'settings'; settings: ReaderSettings }
  | { type: 'toc'; bookTitle: string; toc: TocItem[]; fileName: string; chapters?: Chapter[]; lastRead?: number }
  | { type: 'chapterContent'; content: string; chapterIndex: number }
  | { type: 'bookError'; error: string };

type MessageToExtension =
  | { type: 'addBook' }
  | { type: 'refresh' }
  | { type: 'saveSettings'; settings: ReaderSettings }
  | { type: 'openBook'; fileName: string }
  | { type: 'readChapter'; fileName: string; offset: number; nextOffset?: number; chapterIndex: number };

type ReaderSettings = {
  fontSize: number;
  lineHeight: number;
  paragraphSpacing: number;
};

declare global {
  interface Window {
    acquireVsCodeApi?: () => {
      postMessage: (message: MessageToExtension) => void;
      getState: () => unknown;
      setState: (state: unknown) => void;
    };
  }
}

const defaultSettings: ReaderSettings = {
  fontSize: 14,
  lineHeight: 1.8,
  paragraphSpacing: 12,
};

const emptyBookList = <div className="empty">暂无书籍，点击上方新增</div>;

function App() {
  const vscode = useMemo(() => window.acquireVsCodeApi?.(), []);
  const [books, setBooks] = useState<BookItem[]>([]);
  const [settings, setSettings] = useState<ReaderSettings>(defaultSettings);
  const [currentView, setCurrentView] = useState<'list' | 'toc' | 'content'>('list');
  const [currentToc, setCurrentToc] = useState<{ bookTitle: string; toc: TocItem[]; fileName: string; chapters?: Chapter[]; lastRead?: number } | null>(null);
  const [currentChapterIndex, setCurrentChapterIndex] = useState<number>(-1);
  const [content, setContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loadingText, setLoadingText] = useState<string | null>(null);

  useEffect(() => {
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [currentToc]);

  function handleMessage(event: MessageEvent) {
    const msg = event.data as MessageFromExtension;
    switch (msg.type) {
      case 'bookList':
        setBooks(msg.books || []);
        if (msg.books.length === 0) {
          setCurrentView('list');
        }
        break;
      case 'settings':
        setSettings({ ...defaultSettings, ...msg.settings });
        break;
      case 'toc':
        setCurrentToc({
          bookTitle: msg.bookTitle,
          toc: msg.toc || [],
          fileName: msg.fileName,
          chapters: msg.chapters,
          lastRead: msg.lastRead,
        });
        setCurrentView('toc');
        setContent('');
        setError(null);
        setLoadingText(null);
        break;
      case 'chapterContent':
        setContent(msg.content || '');
        setCurrentChapterIndex(msg.chapterIndex);
        setCurrentView('content');
        setError(null);
        setLoadingText(null);
        break;
      case 'bookError':
        setError(msg.error);
        setCurrentView('content');
        setLoadingText(null);
        break;
    }
  }

  function postMessage(message: MessageToExtension) {
    vscode?.postMessage(message);
  }

  function openBook(name: string) {
    setLoadingText(name);
    postMessage({ type: 'openBook', fileName: name });
  }

  function requestChapter(index: number) {
    if (!currentToc || !currentToc.chapters || !currentToc.chapters[index]) {
      return;
    }
    const chapter = currentToc.chapters[index];
    const nextOffset = currentToc.chapters[index + 1]?.offset;
    setLoadingText(currentToc.toc[index]?.title || '正在加载…');
    postMessage({
      type: 'readChapter',
      fileName: currentToc.fileName,
      offset: chapter.offset,
      nextOffset,
      chapterIndex: index,
    });
  }

  function saveSettings() {
    postMessage({ type: 'saveSettings', settings });
  }

  const readerStyle: React.CSSProperties = {
    fontSize: `${settings.fontSize}px`,
    lineHeight: settings.lineHeight,
  };

  return (
    <div className="app">
      <div className="toolbar">
        <button onClick={() => postMessage({ type: 'addBook' })}>+ 新增</button>
        <button onClick={() => postMessage({ type: 'refresh' })}>刷新列表</button>
        <button onClick={() => setSettings((prev) => ({ ...prev }))}>设置</button>
      </div>

      {currentView === 'list' && (
        <>
          <h3>我的书架</h3>
          <ul id="bookList">
            {books.map((name) => (
              <li key={name} onClick={() => openBook(name)}>{name}</li>
            ))}
          </ul>
          {books.length === 0 && emptyBookList}
        </>
      )}

      {currentView === 'toc' && currentToc && (
        <div id="readerView">
          <div className="reader-header">
            <button onClick={() => setCurrentView('list')}>返回书架</button>
            <span className="reader-title">{currentToc.bookTitle}</span>
          </div>
          <div className="reader-content" style={readerStyle}>
            <ul className="toc-list">
              {currentToc.toc.map((item, index) => (
                <li
                  key={`${index}-${item.title}`}
                  className={`toc-item level-${Math.min(item.level || 1, 4)}${currentToc.lastRead === index ? ' last-read' : ''}`}
                  onClick={() => requestChapter(index)}
                >
                  {item.title}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {currentView === 'content' && (
        <div id="readerView">
          <div className="reader-header">
            <button onClick={() => setCurrentView(currentToc ? 'toc' : 'list')}>
              {currentToc ? '返回目录' : '返回'}
            </button>
            <span className="reader-title">{currentToc?.bookTitle || '出错了'}</span>
          </div>
          <div className="reader-content" style={readerStyle}>
            {loadingText && <div className="loading-tip">正在加载…</div>}
            {error && <div className="error-tip">{error}</div>}
            {!error && !loadingText && content && (
              content.split(/\n\s*\n/).map((paragraph, index) => (
                <p key={index} style={{ marginBottom: `${settings.paragraphSpacing}px` }}>{paragraph}</p>
              ))
            )}
          </div>
          {currentToc && currentToc.chapters && currentToc.chapters.length > 1 && (
            <div className="chapter-nav">
              <button onClick={() => requestChapter(currentChapterIndex - 1)} disabled={currentChapterIndex <= 0}>上一章</button>
              <button onClick={() => requestChapter(currentChapterIndex + 1)} disabled={currentChapterIndex >= currentToc.chapters.length - 1}>下一章</button>
            </div>
          )}
        </div>
      )}

      <div id="settingsPanel" className="settings-panel">
        <h3>阅读设置</h3>
        <div className="settings-row">
          <label>字体大小 (px)</label>
          <input type="number" min={10} max={48} value={settings.fontSize} onChange={(e) => setSettings({ ...settings, fontSize: Number(e.target.value) })} />
        </div>
        <div className="settings-row">
          <label>行高</label>
          <input type="number" min={1} max={3} step={0.1} value={settings.lineHeight} onChange={(e) => setSettings({ ...settings, lineHeight: Number(e.target.value) })} />
        </div>
        <div className="settings-row">
          <label>段落间距 (px)</label>
          <input type="number" min={0} max={64} value={settings.paragraphSpacing} onChange={(e) => setSettings({ ...settings, paragraphSpacing: Number(e.target.value) })} />
        </div>
        <div className="settings-actions">
          <button onClick={saveSettings}>保存</button>
        </div>
      </div>
    </div>
  );
}

export default App;
