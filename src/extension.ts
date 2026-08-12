import * as vscode from "vscode";
import { ReaderWebviewProvider } from "./readerProvider";

export function activate(context: vscode.ExtensionContext) {
  const webviewProvider = new ReaderWebviewProvider(context.extensionUri, context.globalStorageUri, context.globalState);
  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider('mine-reader.list', webviewProvider, {
      webviewOptions: { retainContextWhenHidden: true }
    })
  );

  // 扩展被激活时先执行一次本地书籍扫描
  webviewProvider.initialScan().catch(() => {});
}