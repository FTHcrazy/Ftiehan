import React from "react";
import "./index.css";

interface TabProps {
  onAddBook: () => void;
  onRefresh: () => void;
  onSettings: () => void;
}

export default function Tab({ onAddBook, onRefresh, onSettings }: TabProps) {
  return (
    <div className="tab-container">
      <input type="radio" name="tab" id="tab1" className="tab tab--1" />
      <label className="tab_label" htmlFor="tab1" onClick={onAddBook}>
        新增
      </label>
      <input type="radio" name="tab" id="tab2" className="tab tab--2" />
      <label className="tab_label" htmlFor="tab2" onClick={onRefresh}>
        刷新
      </label>
      <input type="radio" name="tab" id="tab3" className="tab tab--3" />
      <label className="tab_label" htmlFor="tab3" onClick={onSettings}>
        设置
      </label>

      <div className="indicator"></div>
    </div>
  );
}
