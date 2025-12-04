import React, { useEffect, useRef } from 'react';
import './ContextMenu.css';

interface ContextMenuProps {
  x: number;
  y: number;
  options: { label: string; action: () => void }[];
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ x, y, options, onClose }) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div 
      ref={menuRef} 
      className="context-menu" 
      style={{ top: y, left: x }}
    >
      {options.map((option, index) => (
        <div key={index} className="context-menu-item" onClick={() => { option.action(); onClose(); }}>
          {option.label}
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;
