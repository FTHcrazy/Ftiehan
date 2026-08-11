import { useState } from "react";
import { useReader } from "@/context/readerContext";

export default function SettingsPage() {
  const { settings, vscode } = useReader();

  const [localSettings, setLocalSettings] = useState(settings);

  const saveSettings = () => {
    vscode?.postMessage({
      type: "saveSettings",
      settings: localSettings,
    });
  };

  return (
    <div className="settings-page">
      <h3>阅读设置</h3>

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

      <div className="settings-actions">
        <button onClick={saveSettings}>保存设置</button>
      </div>
    </div>
  );
}
