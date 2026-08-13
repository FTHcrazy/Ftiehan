import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import { AddIcon, RefreshIcon, SettingIcon } from "@/components";
import "./index.scss";

export default function HeaderMenu() {
  const navigate = useNavigate();
  const { vscode } = useReader();
  function postMessage(message: MessageToExtension) {
    vscode?.postMessage(message);
  }

  return (
    <div className="header-menu">
      <div className="btn" onClick={() => postMessage({ type: "addBook" })}>
        <AddIcon className="svg-container" />
      </div>
      <div className="btn" onClick={() => postMessage({ type: "refresh" })}>
        <RefreshIcon className="svg-container" />
      </div>
      <div className="btn" onClick={() => navigate(`/settings`)}>
        <SettingIcon className="svg-container" />
      </div>
    </div>
  );
}
