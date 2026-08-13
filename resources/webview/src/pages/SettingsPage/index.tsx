import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useReader } from "@/context/readerContext";
import { BackIcon } from "@/components";
import "./index.scss";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { settings, vscode } = useReader();

  const [localSettings, setLocalSettings] = useState(settings);

  const back = () => navigate(-1);

  const saveSettings = () => {
    vscode?.postMessage({
      type: "saveSettings",
      settings: localSettings,
    });
    setTimeout(() => {
      back();
    }, 200);
  };

  return (
    <div className="settings-page">
      <div className="settings-herder">
        <div className="btn" onClick={back}>
          <BackIcon className="svg-container" />
        </div>
        <span>阅读设置</span>
      </div>

      <div className="settings-panel">
        <div className="settings-row">
          <label>字体大小 (px)</label>

          <input
            type="number"
            min={10}
            max={48}
            value={localSettings.fontSize}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                fontSize: Number(e.target.value),
              })
            }
          />
        </div>
        <div className="settings-row">
          <label>行高</label>

          <input
            type="number"
            min={1}
            max={3}
            step={0.1}
            value={localSettings.lineHeight}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                lineHeight: Number(e.target.value),
              })
            }
          />
        </div>
        <div className="settings-row">
          <label>段落间距 (px)</label>

          <input
            type="number"
            min={0}
            max={64}
            value={localSettings.paragraphSpacing}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                paragraphSpacing: Number(e.target.value),
              })
            }
          />
        </div>

        <div className="settings-row">
          <label>上一章快捷键</label>
          <input
            className="settings-text-input"
            maxLength={1}
            type="text"
            value={localSettings.prevKey}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, prevKey: e.target.value })
            }
          />
        </div>
        <div className="settings-row">
          <label>下一章快捷键</label>
          <input
            className="settings-text-input"
            maxLength={1}
            type="text"
            value={localSettings.nextKey}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, nextKey: e.target.value })
            }
          />
        </div>
        <div className="settings-row">
          <label>向上滚动快捷键</label>
          <input
            type="text"
            className="settings-text-input"
            maxLength={1}
            value={localSettings.scrollUpKey}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                scrollUpKey: e.target.value,
              })
            }
          />
        </div>
        <div className="settings-row">
          <label>向下滚动快捷键</label>
          <input
            type="text"
            className="settings-text-input"
            maxLength={1}
            value={localSettings.scrollDownKey}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                scrollDownKey: e.target.value,
              })
            }
          />
        </div>
        <div className="settings-row">
          <label>滚动间距</label>
          <input
            type="number"
            value={localSettings.scrollAmount}
            onChange={(e) =>
              setLocalSettings({
                ...localSettings,
                scrollAmount: Number(e.target.value),
              })
            }
          />
        </div>
        <div className="settings-row">
          <label>隐藏窗口快捷键</label>
          <input
            type="text"
            className="settings-text-input"
            maxLength={1}
            value={localSettings.hideKey}
            onChange={(e) =>
              setLocalSettings({ ...localSettings, hideKey: e.target.value })
            }
          />
        </div>
      </div>

      <div className="settings-actions">
        <button onClick={saveSettings}>保存</button>
        <button onClick={back}>关闭</button>
      </div>
    </div>
  );
}
