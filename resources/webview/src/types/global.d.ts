declare global {
  interface Window {
    acquireVsCodeApi?: () => {
      postMessage: (message: MessageToExtension) => void;

      getState: () => unknown;

      setState: (state: unknown) => void;
    };
  }
}

export {};
