import React, { useState } from "react";
import "./MultiSearch.css";

const ENGINES = [
  { name: "Google", url: "https://www.google.com/search?q=" },
  { name: "Baidu", url: "https://www.baidu.com/s?wd=" },
  { name: "Bing", url: "https://www.bing.com/search?q=" },
  { name: "DuckDuckGo", url: "https://duckduckgo.com/?q=" },
];

const MultiSearch = () => {
  const [engine, setEngine] = useState(ENGINES[0]);
  const [query, setQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      window.open(`${engine.url}${encodeURIComponent(query)}`, "_blank");
    }
  };

  return (
    <div className="multi-search-container">
      <form onSubmit={handleSearch} className="search-form">
        <select
          value={engine.name}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setEngine(ENGINES.find((eng) => eng.name === e.target.value) || ENGINES[0])
          }
          className="engine-select"
        >
          {ENGINES.map((eng) => (
            <option key={eng.name} value={eng.name}>
              {eng.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`使用 ${engine.name} 搜索...`}
          className="search-input"
        />
        <button type="submit" className="search-button">
          搜索
        </button>
      </form>
    </div>
  );
};

export default MultiSearch;
