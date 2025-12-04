import React, { useState } from 'react';
import './QuoteWidget.css';

const QUOTES = [
  "海内存知己，天涯若比邻。",
  "欲穷千里目，更上一层楼。",
  "路漫漫其修远兮，吾将上下而求索。",
  "学而不思则罔，思而不学则殆。",
  "生活不止眼前的苟且，还有诗和远方。",
  "Stay hungry, stay foolish.",
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "千里之行，始于足下。",
  "不积跬步，无以至千里。",
  "天行健，君子以自强不息。",
  "地势坤，君子以厚德载物。"
];

const QuoteWidget = () => {
  const [quote, setQuote] = useState(QUOTES[0]);

  const changeQuote = () => {
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    setQuote(QUOTES[randomIndex]);
  };

  return (
    <div className="quote-widget" onClick={changeQuote}>
      <p>{quote}</p>
    </div>
  );
};

export default QuoteWidget;
