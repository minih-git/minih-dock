import React, { useState, useEffect } from "react";
import "./SettingsPanel.css";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const [bgType, setBgType] = useState("default"); // default, url, upload
  const [bgValue, setBgValue] = useState("");

  useEffect(() => {
    const savedBg = localStorage.getItem("minih-bg");
    if (savedBg) {
      const { type, value } = JSON.parse(savedBg);
      setBgType(type);
      setBgValue(value);
      applyBackground(type, value);
    }
  }, []);

  const applyBackground = (type: string, value: string) => {
    const appContainer = document.querySelector(".app-container") as HTMLElement;
    if (!appContainer) return;

    if (type === "default") {
      appContainer.style.backgroundImage = "";
      appContainer.style.backgroundSize = "";
    } else if (type === 'url' || type === 'upload') {
      appContainer.style.backgroundImage = `url(${value})`;
      appContainer.style.backgroundSize = 'cover';
      appContainer.style.backgroundPosition = 'center';
    }
  };

  const handleSave = () => {
    const bgConfig = { type: bgType, value: bgValue };
    localStorage.setItem("minih-bg", JSON.stringify(bgConfig));
    applyBackground(bgType, bgValue);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBgType("upload");
        setBgValue(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <h2>设置</h2>
        <div className="setting-group">
          <label>背景类型</label>
          <select value={bgType} onChange={(e) => setBgType(e.target.value)}>
            <option value="default">默认渐变</option>
            <option value="url">图片 URL</option>
            <option value="upload">上传图片</option>
          </select>
        </div>

        {bgType === "url" && (
          <div className="setting-group">
            <label>图片 URL</label>
            <input
              type="text"
              value={bgValue}
              onChange={(e) => setBgValue(e.target.value)}
              placeholder="https://source.unsplash.com/random"
            />
          </div>
        )}

        {bgType === "upload" && (
          <div className="setting-group">
            <label>上传图片</label>
            <input type="file" accept="image/*" onChange={handleFileChange} />
          </div>
        )}

        <div className="settings-actions">
          <button onClick={onClose} className="cancel-btn">
            取消
          </button>
          <button onClick={handleSave} className="save-btn">
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
