import React from "react";
import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import "./index.scss";


export default function HeaderMenu() {
  const navigate = useNavigate();
  const { vscode, books } = useReader();
  function postMessage(message: MessageToExtension) {
    vscode?.postMessage(message);
  }

  return (
    <div className="header-menu">
      <button onClick={() => postMessage({ type: "addBook" })}>+ 新增</button>
      <button onClick={() => postMessage({ type: "refresh" })}>刷新列表</button>
      <button onClick={() => navigate(`/settings`)}>设置</button>
    </div>
  );
}
