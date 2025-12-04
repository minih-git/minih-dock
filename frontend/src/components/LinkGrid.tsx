import React, { useState, useEffect } from 'react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import './LinkGrid.css';
import ContextMenu from './ContextMenu';
import { getCategories, createCategory, deleteCategory, createLink, deleteLink } from '../services/api';

interface Link {
  id?: number; // Added id for backend
  name: string;
  url: string;
  icon: string;
}

interface Category {
  id?: number; // Added id for backend
  category: string; // This maps to 'name' in backend, we might need to map it
  links: Link[];
}

const DEFAULT_LINKS: Category[] = [
  {
    category: '常用',
    links: [
      { name: 'Google', url: 'https://google.com', icon: 'https://www.google.com/favicon.ico' },
      { name: 'GitHub', url: 'https://github.com', icon: 'https://github.com/favicon.ico' },
      { name: 'YouTube', url: 'https://youtube.com', icon: 'https://www.youtube.com/favicon.ico' },
      { name: 'Bilibili', url: 'https://bilibili.com', icon: 'https://www.bilibili.com/favicon.ico' },
    ]
  },
  {
    category: '工作',
    links: [
      { name: 'Gmail', url: 'https://gmail.com', icon: 'https://mail.google.com/favicon.ico' },
      { name: 'ChatGPT', url: 'https://chat.openai.com', icon: 'https://chat.openai.com/favicon.ico' },
      { name: 'Notion', url: 'https://notion.so', icon: 'https://www.notion.so/favicon.ico' },
    ]
  },
  {
    category: '娱乐',
    links: [
      { name: 'Netflix', url: 'https://netflix.com', icon: 'https://www.netflix.com/favicon.ico' },
      { name: 'Spotify', url: 'https://spotify.com', icon: 'https://open.spotify.com/favicon.ico' },
    ]
  }
];

const SortableLinkItem = ({ link, onContextMenu }: { link: Link; onContextMenu: (e: React.MouseEvent) => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: link.name });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners} 
      className="link-item-wrapper"
      onContextMenu={onContextMenu}
    >
      <a href={link.url} target="_blank" rel="noopener noreferrer" className="link-item">
        <img src={link.icon} alt={link.name} className="link-icon" onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/32')} />
        <span className="link-name">{link.name}</span>
      </a>
    </div>
  );
};

const LinkGrid = ({ isLoggedIn }: { isLoggedIn: boolean }) => {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_LINKS);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; type: 'empty' | 'category' | 'link'; categoryIndex?: number; linkIndex?: number } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newLink, setNewLink] = useState({ name: '', url: '', category: '常用' });

  // Fetch data on load or when login status changes
  useEffect(() => {
    const fetchData = async () => {
      if (isLoggedIn) {
        try {
          const data = await getCategories();
          // Map backend data to frontend structure
          const mappedData = data.map((cat: any) => ({
            id: cat.id,
            category: cat.name,
            links: cat.links.map((link: any) => ({
              id: link.id,
              name: link.name,
              url: link.url,
              icon: link.icon
            }))
          }));
          if (mappedData.length > 0) {
            setCategories(mappedData);
          } else {
            // If new user has no data, maybe initialize with defaults? 
            // For now let's keep it empty or maybe prompt user.
            setCategories([]); 
          }
        } catch (error) {
          console.error("Failed to fetch categories", error);
        }
      } else {
        const saved = localStorage.getItem('minih-links');
        if (saved) {
          setCategories(JSON.parse(saved));
        } else {
          setCategories(DEFAULT_LINKS);
        }
      }
    };
    fetchData();
  }, [isLoggedIn]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent, categoryIndex: number) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      setCategories((items) => {
        const newCategories = [...items];
        const category = newCategories[categoryIndex];
        const oldIndex = category.links.findIndex((link) => link.name === active.id);
        const newIndex = category.links.findIndex((link) => link.name === over?.id);

        category.links = arrayMove(category.links, oldIndex, newIndex);
        
        if (!isLoggedIn) {
          localStorage.setItem('minih-links', JSON.stringify(newCategories));
        }
        // TODO: Implement backend reordering if needed
        return newCategories;
      });
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLink.category) return;

    if (isLoggedIn) {
      try {
        // Find if category exists
        let category = categories.find(c => c.category === newLink.category);
        let categoryId = category?.id;

        if (!category) {
          // Create new category
          const newCat = await createCategory(newLink.category);
          categoryId = newCat.id;
          // We need to refresh or update local state. 
          // Let's update local state to avoid refetching immediately
           setCategories(prev => [...prev, { id: newCat.id, category: newCat.name, links: [] }]);
           category = { id: newCat.id, category: newCat.name, links: [] }; // Temporary ref
        }

        if (newLink.name && newLink.url && categoryId) {
           const createdLink = await createLink(newLink.name, newLink.url, categoryId);
           setCategories(prev => prev.map(c => {
             if (c.id === categoryId) {
               return { ...c, links: [...c.links, { id: createdLink.id, name: createdLink.name, url: createdLink.url, icon: createdLink.icon }] };
             }
             return c;
           }));
        }
      } catch (error) {
        console.error("Failed to add link/category", error);
        alert("Failed to save to server");
      }
    } else {
      // LocalStorage logic
      setCategories(prev => {
        const newCategories = [...prev];
        let categoryIndex = newCategories.findIndex(c => c.category === newLink.category);
        
        if (categoryIndex === -1) {
          newCategories.push({ category: newLink.category, links: [] });
          categoryIndex = newCategories.length - 1;
        }

        if (newLink.name && newLink.url) {
          const iconUrl = `https://www.google.com/s2/favicons?domain=${newLink.url}&sz=64`;
          newCategories[categoryIndex].links.push({
            name: newLink.name,
            url: newLink.url.startsWith('http') ? newLink.url : `https://${newLink.url}`,
            icon: iconUrl
          });
        }

        localStorage.setItem('minih-links', JSON.stringify(newCategories));
        return newCategories;
      });
    }

    setNewLink({ name: '', url: '', category: '常用' });
    setIsModalOpen(false);
  };

  const handleContextMenu = (e: React.MouseEvent, type: 'empty' | 'category' | 'link', categoryIndex?: number, linkIndex?: number) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      type,
      categoryIndex,
      linkIndex
    });
  };

  const handleMenuAction = async (action: 'new-category' | 'new-link' | 'delete-category' | 'delete-link') => {
    if (action === 'new-category') {
      setNewLink({ name: '', url: '', category: '' });
      setIsModalOpen(true);
    } else if (action === 'new-link' && contextMenu?.categoryIndex !== undefined) {
      const category = categories[contextMenu.categoryIndex].category;
      setNewLink({ name: '', url: '', category });
      setIsModalOpen(true);
    } else if (action === 'delete-category' && contextMenu?.categoryIndex !== undefined) {
      if (window.confirm('确定要删除这个分类及其所有链接吗？')) {
        if (isLoggedIn) {
          const categoryId = categories[contextMenu.categoryIndex].id;
          if (categoryId) {
            try {
              await deleteCategory(categoryId);
              setCategories(prev => prev.filter((_, idx) => idx !== contextMenu.categoryIndex));
            } catch (e) {
              alert("Delete failed");
            }
          }
        } else {
          setCategories(prev => {
            const newCategories = [...prev];
            newCategories.splice(contextMenu.categoryIndex!, 1);
            localStorage.setItem('minih-links', JSON.stringify(newCategories));
            return newCategories;
          });
        }
      }
    } else if (action === 'delete-link' && contextMenu?.categoryIndex !== undefined && contextMenu?.linkIndex !== undefined) {
      if (window.confirm('确定要删除这个链接吗？')) {
        if (isLoggedIn) {
           const linkId = categories[contextMenu.categoryIndex].links[contextMenu.linkIndex].id;
           if (linkId) {
             try {
               await deleteLink(linkId);
               setCategories(prev => {
                 const newCats = [...prev];
                 newCats[contextMenu.categoryIndex!].links.splice(contextMenu.linkIndex!, 1);
                 return newCats;
               });
             } catch (e) {
               alert("Delete failed");
             }
           }
        } else {
          setCategories(prev => {
            const newCategories = [...prev];
            newCategories[contextMenu.categoryIndex!].links.splice(contextMenu.linkIndex!, 1);
            localStorage.setItem('minih-links', JSON.stringify(newCategories));
            return newCategories;
          });
        }
      }
    }
    setContextMenu(null);
  };

  return (
    <div 
      className="link-grid-container"
      onContextMenu={(e) => handleContextMenu(e, 'empty')}
    >
      {/* Add Link button hidden as per request */}
      {/* <div className="grid-actions">
        <button onClick={() => setIsModalOpen(true)} className="add-link-btn">+ Add Link</button>
      </div> */}

      {categories.map((cat, idx) => (
        <div 
          key={idx} 
          className="category-section"
          onContextMenu={(e) => handleContextMenu(e, 'category', idx)}
        >
          <h3 className="category-title">{cat.category}</h3>
          <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragEnd={(e) => handleDragEnd(e, idx)}
          >
            <SortableContext 
              items={cat.links.map(l => l.name)} 
              strategy={rectSortingStrategy}
            >
              <div className="links-grid">
                {cat.links.map((link, linkIdx) => (
                  <SortableLinkItem 
                    key={link.name} 
                    link={link} 
                    onContextMenu={(e) => handleContextMenu(e, 'link', idx, linkIdx)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      ))}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          options={
            contextMenu.type === 'empty' 
              ? [{ label: '新建分类', action: () => handleMenuAction('new-category') }]
              : contextMenu.type === 'category'
                ? [
                    { label: '添加链接', action: () => handleMenuAction('new-link') },
                    { label: '删除分类', action: () => handleMenuAction('delete-category') }
                  ]
                : [ // link type
                    { label: '删除链接', action: () => handleMenuAction('delete-link') }
                  ]
          }
        />
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>{newLink.category && !newLink.name ? '添加新链接' : '新建分类'}</h3>
            <form onSubmit={handleAddLink}>
              <input
                type="text"
                placeholder="分类名称"
                value={newLink.category}
                onChange={e => setNewLink({...newLink, category: e.target.value})}
                required
              />
              <p style={{fontSize: '0.8rem', color: '#666', margin: '0.5rem 0'}}>
                {newLink.category && !newLink.name ? '添加到此分类' : '留空名称/URL仅创建分类'}
              </p>
              <input
                type="text"
                placeholder="链接名称 (仅创建分类可留空)"
                value={newLink.name}
                onChange={e => setNewLink({...newLink, name: e.target.value})}
              />
              <input
                type="text"
                placeholder="链接 URL (仅创建分类可留空)"
                value={newLink.url}
                onChange={e => setNewLink({...newLink, url: e.target.value})}
              />
              <div className="modal-actions">
                <button type="button" onClick={() => setIsModalOpen(false)}>取消</button>
                <button type="submit">添加</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LinkGrid;
