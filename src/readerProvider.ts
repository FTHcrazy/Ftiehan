import * as vscode from "vscode";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { EPub } from "epub2";
import * as iconv from "iconv-lite";

const BOOK_EXTS = new Set([
  ".epub",
  ".pdf",
  ".mobi",
  ".azw3",
  ".txt",
  ".docx",
  ".fb2",
  ".djvu",
]);

type ReaderTheme = "auto" | "green" | "warm" | "dark" | "mi-eye";

const CHAPTER_TITLE_RE =
  /^\s*(?:第\s*[零〇一二三四五六七八九十百千万兩两貳參肆伍陸柒捌玖拾佰仟萬0-9]+\s*(?:章|回|卷|集|篇|部|节)|[Cc]hapter\s+[0-9０-９]+).*$/;
const TXT_META_RE =
  /[『」』「」]|作者[：:]|状态[：:]|内容简介|本书地址|更新时间|最后更新|txt下载/i;

export class ReaderWebviewProvider implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;
  private readonly booksDir: string;
  private readonly fileEncodings = new Map<string, string>();
  private readonly state: vscode.Memento;
  private settings: {
    fontSize: number;
    lineHeight: number;
    paragraphSpacing: number;
    prevKey: string;
    nextKey: string;
    hideKey: string;
    scrollUpKey: string;
    scrollDownKey: string;
    scrollAmount: number;
    theme: ReaderTheme;
    singleHandMode: boolean;
  };
  private progress: Record<string, { lastChapter: number; timestamp: number }>;

  constructor(
    private readonly extensionUri: vscode.Uri,
    globalStorageUri: vscode.Uri,
    state: vscode.Memento,
  ) {
    this.state = state;
    const homeDir = os.homedir();
    this.booksDir = path.join(homeDir, "Mine Reader", "books");
    if (!fs.existsSync(this.booksDir)) {
      fs.mkdirSync(this.booksDir, { recursive: true });
    }
    const defaults: {
      fontSize: number;
      lineHeight: number;
      paragraphSpacing: number;
      prevKey: string;
      nextKey: string;
      hideKey: string;
      scrollUpKey: string;
      scrollDownKey: string;
      scrollAmount: number;
      theme: ReaderTheme;
      singleHandMode: boolean;
    } = {
      fontSize: 14,
      lineHeight: 1.8,
      paragraphSpacing: 12,
      prevKey: "a",
      nextKey: "d",
      hideKey: "q",
      scrollUpKey: "w",
      scrollDownKey: "s",
      scrollAmount: 120,
      theme: "auto",
      singleHandMode: false,
    };
    this.settings = this.state.get(
      "readerSettings",
      defaults,
    ) as typeof defaults;
    this.progress = this.state.get("readerProgress", {});
  }

  resolveWebviewView(webviewView: vscode.WebviewView) {
    this.view = webviewView;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.joinPath(this.extensionUri, "resources", "dist"),
      ],
    };
    webviewView.webview.html = this.loadHtml(webviewView.webview);

    webviewView.webview.onDidReceiveMessage((msg) => {
      switch (msg.type) {
        case "init":
          this.sendSettings();
          this.sendBookList();
          break;
        case "addBook":
          this.openBooksFolder();
          break;
        case "refresh":
          this.sendBookList();
          break;
        case "saveSettings":
          if (msg.settings) {
            this.settings = Object.assign(this.settings, msg.settings);
            if (typeof this.settings.prevKey === "string") {
              this.settings.prevKey =
                this.settings.prevKey.trim().slice(0, 1).toLowerCase() || "a";
            }
            if (typeof this.settings.nextKey === "string") {
              this.settings.nextKey =
                this.settings.nextKey.trim().slice(0, 1).toLowerCase() || "d";
            }
            if (typeof this.settings.hideKey === "string") {
              this.settings.hideKey =
                this.settings.hideKey.trim().slice(0, 1).toLowerCase() || "q";
            }
            if (typeof this.settings.scrollUpKey === "string") {
              this.settings.scrollUpKey =
                this.settings.scrollUpKey.trim().slice(0, 1).toLowerCase() ||
                "w";
            }
            if (typeof this.settings.scrollDownKey === "string") {
              this.settings.scrollDownKey =
                this.settings.scrollDownKey.trim().slice(0, 1).toLowerCase() ||
                "s";
            }
            const validThemes = [
              "auto",
              "green",
              "warm",
              "dark",
              "mi-eye",
            ] as const;
            if (
              typeof this.settings.theme !== "string" ||
              !validThemes.includes(
                this.settings.theme as (typeof validThemes)[number],
              )
            ) {
              this.settings.theme = "auto";
            }
            this.settings.singleHandMode = !!this.settings.singleHandMode;
            this.state.update("readerSettings", this.settings).then(
              () => {},
              () => {},
            );
            this.sendSettings();
          }
          break;
        case "openBook":
          this.openBook(msg.fileName).catch((e) => {
            this.view?.webview.postMessage({
              type: "bookError",
              error: `未知错误: ${e instanceof Error ? e.message : String(e)}`,
            });
          });
          break;
        case "openInEditor":
          this.openInEditor(msg.fileName);
          break;
        case "readChapter":
          // 保存进度（若提供章节索引）
          if (typeof msg.chapterIndex === "number") {
            this.saveProgress(msg.fileName, msg.chapterIndex);
          }
          this.readChapter(
            msg.fileName,
            msg.offset,
            msg.nextOffset,
            msg.chapterIndex,
          ).catch((e) => {
            this.view?.webview.postMessage({
              type: "bookError",
              error: `读取章节失败: ${e instanceof Error ? e.message : String(e)}`,
            });
          });
          break;
      }
    });

    // send current settings and book list to webview when it resolves
    this.sendSettings();
    this.sendBookList();
  }

  private saveProgress(fileName: string, chapterIndex: number) {
    try {
      this.progress[fileName] = {
        lastChapter: chapterIndex,
        timestamp: Date.now(),
      };
      this.state.update("readerProgress", this.progress).then(
        () => {},
        () => {},
      );
    } catch (e) {
      // ignore
    }
  }

  public async initialScan() {
    if (!fs.existsSync(this.booksDir)) {
      fs.mkdirSync(this.booksDir, { recursive: true });
    }
    const books = this.scanBooks();
    console.log("[mine-reader] initialScan found", books.length, "books");
    if (this.view) {
      this.view.webview.postMessage({ type: "bookList", books });
    }
  }

  public async refreshBooks() {
    this.sendBookList();
  }

  private async openInEditor(fileName: string) {
    const filePath = path.join(this.booksDir, fileName);
    const uri = vscode.Uri.file(filePath);
    await vscode.commands.executeCommand("vscode.open", uri);
  }

  private loadHtml(webview: vscode.Webview): string {
    const distUri = vscode.Uri.joinPath(this.extensionUri, "resources", "dist");
    const htmlPath = vscode.Uri.joinPath(distUri, "index.html");
    let html = fs.readFileSync(htmlPath.fsPath, "utf-8");

    html = html.replace(/(href|src)=["']([^"']+)["']/g, (match, attr, url) => {
      if (/^(https?:|data:|blob:|mailto:|tel:)/.test(url)) {
        return match;
      }
      const normalized = url.replace(/^\.\//, "").replace(/^\//, "");
      const assetUri = webview.asWebviewUri(
        vscode.Uri.joinPath(distUri, normalized),
      );
      return `${attr}="${assetUri}"`;
    });

    return html;
  }

  private async openBooksFolder() {
    const uri = vscode.Uri.file(this.booksDir);
    await vscode.commands.executeCommand("revealFileInOS", uri);
  }

  private sendSettings() {
    if (!this.view) {
      return;
    }
    this.view.webview.postMessage({
      type: "updateSettings",
      settings: this.settings,
    });
  }

  private sendBookList() {
    if (!this.view) {
      return;
    }
    const books = this.scanBooks();
    // 清理已删除文件的阅读记录
    const bookSet = new Set(books);
    const keys = Object.keys(this.progress || {});
    const removed = keys.filter((k) => !bookSet.has(k));
    if (removed.length > 0) {
      removed.forEach((k) => delete this.progress[k]);
      this.state.update("readerProgress", this.progress).then(
        () => {},
        () => {},
      );
    }
    this.view.webview.postMessage({ type: "bookList", books });
  }

  private scanBooks(): string[] {
    if (!fs.existsSync(this.booksDir)) {
      return [];
    }
    return fs
      .readdirSync(this.booksDir)
      .filter((f) => BOOK_EXTS.has(path.extname(f).toLowerCase()))
      .sort();
  }

  private async openBook(fileName: string) {
    if (!this.view) {
      return;
    }
    const filePath = path.join(this.booksDir, fileName);
    const ext = path.extname(fileName).toLowerCase();
    console.log(
      "[mine-reader] openBook:",
      fileName,
      "ext:",
      ext,
      "path:",
      filePath,
    );

    try {
      if (ext === ".epub") {
        console.log("[mine-reader] Parsing EPUB...");
        const book = await EPub.createAsync(filePath);
        console.log(
          "[mine-reader] EPUB parsed, toc length:",
          (book.toc as any[])?.length,
        );
        const toc = (book.toc as any[]).map((item) => ({
          title: item.title || "未命名章节",
          level: item.level || 1,
        }));
        const bookTitle = book.metadata?.title || fileName;
        this.view.webview.postMessage({
          type: "toc",
          bookTitle,
          toc,
          fileName,
          chapters: undefined,
          lastRead: this.progress[fileName]?.lastChapter ?? -1,
        });
      } else if (ext === ".txt") {
        console.log("[mine-reader] Parsing TXT chapters...");
        const chapters = await this.parseTxtChapters(filePath);
        console.log("[mine-reader] TXT chapters found:", chapters.length);
        const bookTitle = path.basename(fileName, ext);
        if (chapters.length === 0) {
          this.view.webview.postMessage({
            type: "bookError",
            error: "未检测到章节结构，无法解析目录",
          });
        } else {
          this.view.webview.postMessage({
            type: "toc",
            bookTitle,
            toc: chapters.map((c) => ({ title: c.title, level: 1 })),
            fileName,
            chapters,
            lastRead: this.progress[fileName]?.lastChapter ?? -1,
          });
        }
      } else {
        this.view.webview.postMessage({
          type: "bookError",
          error: `暂不支持 ${ext} 格式，目前支持 .epub 和 .txt`,
        });
      }
    } catch (e) {
      console.error("[mine-reader] openBook error:", e);
      this.view.webview.postMessage({
        type: "bookError",
        error: `解析失败: ${e instanceof Error ? e.message : String(e)}`,
      });
    }
  }

  private decode(buf: Buffer, encoding: string): string {
    return encoding === "utf-8"
      ? buf.toString("utf-8")
      : iconv.decode(buf, encoding);
  }

  /**
   * 用指定编码解析 TXT 章节，返回章节列表（可能为空）。
   * 一次性读取整个文件 Buffer，逐行解析并精确追踪字节偏移量。
   */
  private async _parseWithEncoding(
    filePath: string,
    encoding: string,
  ): Promise<{ title: string; offset: number }[]> {
    const chapters: { title: string; offset: number }[] = [];

    const buf = await fs.promises.readFile(filePath);
    const text = this.decode(buf, encoding);
    const lines = text.split(/\n/);

    let cursor = 0;
    for (const rawLine of lines) {
      // 去掉当前行末尾的 \r（如果有）
      const line = rawLine.replace(/\r$/, "");
      const lineByteLen =
        encoding === "utf-8"
          ? Buffer.byteLength(rawLine, "utf-8")
          : iconv.encode(rawLine, encoding).length;

      if (!TXT_META_RE.test(line) && CHAPTER_TITLE_RE.test(line)) {
        const trimmedTitle = line.trim();
        const last = chapters[chapters.length - 1];
        // 下一行的起始字节偏移量
        const nextLineOffset = cursor + lineByteLen + 1;
        if (last && last.title === trimmedTitle) {
          // 重复章节标题（如无缩进 + 带缩进两行相同标题）：
          // 将偏移量指向重复行之后，跳过标题行直接展示正文内容
          last.offset = nextLineOffset;
        } else {
          chapters.push({ title: trimmedTitle, offset: cursor });
        }
      }
      // +1 对应被 split 消费掉的 \n
      cursor += lineByteLen + 1;
    }
    return chapters;
  }

  private async parseTxtChapters(
    filePath: string,
  ): Promise<{ title: string; offset: number }[]> {
    // 先用 UTF-8 尝试解析
    let chapters = await this._parseWithEncoding(filePath, "utf-8");
    if (chapters.length > 0) {
      this.fileEncodings.set(filePath, "utf-8");
      console.log(
        "[mine-reader] TXT parsed with utf-8, chapters:",
        chapters.length,
      );
      return chapters;
    }
    // UTF-8 未找到章节，回退 GB18030
    chapters = await this._parseWithEncoding(filePath, "gb18030");
    this.fileEncodings.set(filePath, chapters.length > 0 ? "gb18030" : "utf-8");
    console.log(
      "[mine-reader] TXT parsed with gb18030, chapters:",
      chapters.length,
    );
    return chapters;
  }

  private async readChapter(
    fileName: string,
    offset: number,
    nextOffset?: number,
    chapterIndex?: number,
  ) {
    if (!this.view) {
      return;
    }
    const filePath = path.join(this.booksDir, fileName);
    const encoding = this.fileEncodings.get(filePath) || "utf-8";
    const fd = await fs.promises.open(filePath, "r");
    try {
      const { size } = await fd.stat();
      const end = nextOffset ? Math.min(nextOffset, size) : size;
      const len = Math.min(end - offset, 500_000);
      const buf = Buffer.alloc(len);
      await fd.read(buf, 0, len, offset);
      const content = this.decode(buf, encoding).replace(/^\s+/, "");
      this.view.webview.postMessage({
        type: "chapterContent",
        content,
        chapterIndex,
        lastRead: this.progress[fileName]?.lastChapter ?? -1,
      });
    } finally {
      await fd.close();
    }
  }
}
