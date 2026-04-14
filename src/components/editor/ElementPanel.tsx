import { useState } from 'react';
import { 
  WatchFaceElement, 
  ElementType, 
  ELEMENT_TEMPLATES 
} from '../../types/watchface';
import styles from './ElementPanel.module.css';

interface ElementPanelProps {
  elements: WatchFaceElement[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: (type: ElementType) => void;
  onUpdate: (id: string, updates: Partial<WatchFaceElement>) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

const ELEMENT_ICONS: Record<ElementType, string> = {
  background: '🖼️',
  hour: '🕐',
  minute: '🕑',
  second: '🕒',
  date: '📅',
  month: '📆',
  weekday: '📋',
  battery: '🔋',
  steps: '👟',
  heart: '❤️',
};

const ELEMENT_LABELS: Record<ElementType, string> = {
  background: 'Background',
  hour: 'Hour Hand',
  minute: 'Minute Hand',
  second: 'Second Hand',
  date: 'Date',
  month: 'Month',
  weekday: 'Weekday',
  battery: 'Battery',
  steps: 'Steps',
  heart: 'Heart Rate',
};

export default function ElementPanel({
  elements,
  selectedId,
  onSelect,
  onAdd,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
}: ElementPanelProps) {
  const [isAdding, setIsAdding] = useState(false);

  const selectedElement = elements.find(e => e.id === selectedId);

  const handleAdd = (type: ElementType) => {
    onAdd(type);
    setIsAdding(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedId) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const image = event.target?.result as string;
      onUpdate(selectedId, { image });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h3>Elements</h3>
        <button 
          className={styles.addBtn}
          onClick={() => setIsAdding(!isAdding)}
        >
          {isAdding ? '✕ Cancel' : '+ Add Element'}
        </button>
      </div>

      {isAdding && (
        <div className={styles.addMenu}>
          {(Object.keys(ELEMENT_TEMPLATES) as ElementType[]).map(type => (
            <button
              key={type}
              className={styles.addItem}
              onClick={() => handleAdd(type)}
            >
              <span>{ELEMENT_ICONS[type]}</span>
              {ELEMENT_LABELS[type]}
            </button>
          ))}
        </div>
      )}

      <div className={styles.list}>
        {elements.map((el, index) => (
          <div
            key={el.id}
            className={`${styles.item} ${el.id === selectedId ? styles.selected : ''} ${!el.visible ? styles.hidden : ''}`}
            onClick={() => onSelect(el.id)}
          >
            <span className={styles.icon}>{ELEMENT_ICONS[el.type]}</span>
            <span className={styles.label}>{ELEMENT_LABELS[el.type]}</span>
            <div className={styles.controls}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdate(el.id, { visible: !el.visible });
                }}
                className={styles.controlBtn}
                title={el.visible ? 'Hide' : 'Show'}
              >
                {el.visible ? '👁' : '🚫'}
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveUp(el.id);
                }}
                disabled={index === 0}
                className={styles.controlBtn}
              >
                ↑
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMoveDown(el.id);
                }}
                disabled={index === elements.length - 1}
                className={styles.controlBtn}
              >
                ↓
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(el.id);
                }}
                className={`${styles.controlBtn} ${styles.delete}`}
              >
                🗑
              </button>
            </div>
          </div>
        ))}
      </div>

      {selectedElement && (
        <div className={styles.properties}>
          <h4>Properties</h4>
          
          <div className={styles.field}>
            <label>Position X</label>
            <input
              type="number"
              value={selectedElement.position.x}
              onChange={(e) => onUpdate(selectedElement.id, {
                position: { ...selectedElement.position, x: parseInt(e.target.value) || 0 }
              })}
            />
          </div>

          <div className={styles.field}>
            <label>Position Y</label>
            <input
              type="number"
              value={selectedElement.position.y}
              onChange={(e) => onUpdate(selectedElement.id, {
                position: { ...selectedElement.position, y: parseInt(e.target.value) || 0 }
              })}
            />
          </div>

          {selectedElement.size && (
            <>
              <div className={styles.field}>
                <label>Width</label>
                <input
                  type="number"
                  value={selectedElement.size.width}
                  onChange={(e) => onUpdate(selectedElement.id, {
                    size: { ...selectedElement.size, width: parseInt(e.target.value) || 0 }
                  })}
                />
              </div>

              <div className={styles.field}>
                <label>Height</label>
                <input
                  type="number"
                  value={selectedElement.size.height}
                  onChange={(e) => onUpdate(selectedElement.id, {
                    size: { ...selectedElement.size, height: parseInt(e.target.value) || 0 }
                  })}
                />
              </div>
            </>
          )}

          {selectedElement.pivotX !== undefined && (
            <>
              <div className={styles.field}>
                <label>Pivot X</label>
                <input
                  type="number"
                  value={selectedElement.pivotX}
                  onChange={(e) => onUpdate(selectedElement.id, {
                    pivotX: parseInt(e.target.value) || 0
                  })}
                />
              </div>

              <div className={styles.field}>
                <label>Pivot Y</label>
                <input
                  type="number"
                  value={selectedElement.pivotY}
                  onChange={(e) => onUpdate(selectedElement.id, {
                    pivotY: parseInt(e.target.value) || 0
                  })}
                />
              </div>
            </>
          )}

          {selectedElement.color && (
            <div className={styles.field}>
              <label>Color</label>
              <input
                type="color"
                value={selectedElement.color}
                onChange={(e) => onUpdate(selectedElement.id, { color: e.target.value })}
              />
            </div>
          )}

          {selectedElement.fontSize && (
            <div className={styles.field}>
              <label>Font Size</label>
              <input
                type="number"
                value={selectedElement.fontSize}
                onChange={(e) => onUpdate(selectedElement.id, {
                  fontSize: parseInt(e.target.value) || 12
                })}
              />
            </div>
          )}

          {['background', 'hour', 'minute', 'second'].includes(selectedElement.type) && (
            <div className={styles.field}>
              <label>Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
              {selectedElement.image && (
                <img 
                  src={selectedElement.image} 
                  alt="Preview" 
                  className={styles.imagePreview}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}