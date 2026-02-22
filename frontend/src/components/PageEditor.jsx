import { useState } from 'react';

const blockTemplates = {
  text: { text: '' },
  checklist: { items: [{ text: 'New item', done: false }] },
  task_table: { columns: ['Task', 'Status', 'Due'], rows: [] }
};

// Notion-like block editor with drag/drop reorder and block type rendering.
export default function PageEditor({ page, onAddBlock, onUpdateBlock, onReorder }) {
  const [dragId, setDragId] = useState(null);

  if (!page) {
    return <div className="panel">Select or create a page to start writing.</div>;
  }

  const handleDrop = (targetId) => {
    if (!dragId || dragId === targetId) return;
    const ids = [...page.blocks.map((b) => b.id)];
    const sourceIndex = ids.indexOf(dragId);
    const targetIndex = ids.indexOf(targetId);
    ids.splice(sourceIndex, 1);
    ids.splice(targetIndex, 0, dragId);
    onReorder(ids);
    setDragId(null);
  };

  return (
    <div className="panel">
      <h2>{page.title}</h2>
      <div className="block-adders">
        {Object.keys(blockTemplates).map((type) => (
          <button key={type} onClick={() => onAddBlock(type, blockTemplates[type])}>Add {type}</button>
        ))}
      </div>
      {page.blocks.map((block) => (
        <div
          key={block.id}
          className="block"
          draggable
          onDragStart={() => setDragId(block.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => handleDrop(block.id)}
        >
          <small>{block.type}</small>
          {block.type === 'text' && (
            <textarea
              value={block.content.text || ''}
              placeholder="Write something..."
              onChange={(e) => onUpdateBlock(block.id, 'text', { text: e.target.value })}
            />
          )}
          {block.type === 'checklist' && (
            <div>
              {(block.content.items || []).map((item, idx) => (
                <label key={idx} className="check-row">
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={(e) => {
                      const items = [...block.content.items];
                      items[idx] = { ...items[idx], done: e.target.checked };
                      onUpdateBlock(block.id, 'checklist', { items });
                    }}
                  />
                  <input
                    value={item.text}
                    onChange={(e) => {
                      const items = [...block.content.items];
                      items[idx] = { ...items[idx], text: e.target.value };
                      onUpdateBlock(block.id, 'checklist', { items });
                    }}
                  />
                </label>
              ))}
            </div>
          )}
          {block.type === 'task_table' && <div className="table-hint">Use Tasks View to manage structured tasks.</div>}
        </div>
      ))}
    </div>
  );
}
