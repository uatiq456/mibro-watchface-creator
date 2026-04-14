import { useState, useCallback } from 'react';
import { 
  WatchFaceConfig, 
  WatchFaceElement, 
  ElementType,
  ELEMENT_TEMPLATES,
  MIBRO_AIR_CONFIG 
} from '../../types/watchface';
import ElementPanel from './ElementPanel';
import PreviewCanvas from './PreviewCanvas';
import ExportPanel from '../export/ExportPanel';
import styles from './WatchFaceEditor.module.css';

export default function WatchFaceEditor() {
  const [config, setConfig] = useState<WatchFaceConfig>({
    width: MIBRO_AIR_CONFIG.width,
    height: MIBRO_AIR_CONFIG.height,
    name: 'My Watch Face',
    author: '',
    version: '1.0',
    elements: [
      {
        id: 'bg-1',
        type: 'background',
        position: { x: 0, y: 0 },
        size: { width: 240, height: 240 },
        visible: true,
      },
      {
        id: 'hour-1',
        type: 'hour',
        position: { x: 120, y: 120 },
        size: { width: 80, height: 12 },
        pivotX: 6,
        pivotY: 6,
        color: '#ffffff',
        visible: true,
      },
      {
        id: 'minute-1',
        type: 'minute',
        position: { x: 120, y: 120 },
        size: { width: 110, height: 10 },
        pivotX: 5,
        pivotY: 5,
        color: '#ffffff',
        visible: true,
      },
      {
        id: 'second-1',
        type: 'second',
        position: { x: 120, y: 120 },
        size: { width: 120, height: 4 },
        pivotX: 2,
        pivotY: 2,
        color: '#ff0000',
        visible: true,
      },
    ],
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewCanvas, setPreviewCanvas] = useState<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'elements' | 'export'>('elements');

  const generateId = () => Math.random().toString(36).substr(2, 9);

  const handleAddElement = useCallback((type: ElementType) => {
    const template = ELEMENT_TEMPLATES[type];
    const newElement: WatchFaceElement = {
      id: `${type}-${generateId()}`,
      ...template,
      position: { ...template.position },
      size: template.size ? { ...template.size } : undefined,
    } as WatchFaceElement;

    setConfig(prev => ({
      ...prev,
      elements: [...prev.elements, newElement],
    }));
    setSelectedId(newElement.id);
  }, []);

  const handleUpdateElement = useCallback((id: string, updates: Partial<WatchFaceElement>) => {
    setConfig(prev => ({
      ...prev,
      elements: prev.elements.map(el =>
        el.id === id ? { ...el, ...updates } : el
      ),
    }));
  }, []);

  const handleDeleteElement = useCallback((id: string) => {
    setConfig(prev => ({
      ...prev,
      elements: prev.elements.filter(el => el.id !== id),
    }));
    if (selectedId === id) setSelectedId(null);
  }, [selectedId]);

  const handleMoveElement = useCallback((id: string, direction: 'up' | 'down') => {
    setConfig(prev => {
      const index = prev.elements.findIndex(el => el.id === id);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.elements.length) return prev;
      
      const newElements = [...prev.elements];
      [newElements[index], newElements[newIndex]] = [newElements[newIndex], newElements[index]];
      
      return { ...prev, elements: newElements };
    });
  }, []);

  const handleUpdateConfig = (updates: Partial<WatchFaceConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  };

  return (
    <div className={styles.editor}>
      <div className={styles.sidebar}>
        <div className={styles.config}>
          <h3>Watch Face Info</h3>
          <div className={styles.field}>
            <label>Name</label>
            <input
              type="text"
              value={config.name}
              onChange={(e) => handleUpdateConfig({ name: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Author</label>
            <input
              type="text"
              value={config.author}
              onChange={(e) => handleUpdateConfig({ author: e.target.value })}
            />
          </div>
          <div className={styles.field}>
            <label>Version</label>
            <input
              type="text"
              value={config.version}
              onChange={(e) => handleUpdateConfig({ version: e.target.value })}
            />
          </div>
        </div>

        <div className={styles.tabs}>
          <button
            className={activeTab === 'elements' ? styles.active : ''}
            onClick={() => setActiveTab('elements')}
          >
            Elements
          </button>
          <button
            className={activeTab === 'export' ? styles.active : ''}
            onClick={() => setActiveTab('export')}
          >
            Export
          </button>
        </div>

        {activeTab === 'elements' ? (
          <ElementPanel
            elements={config.elements}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onAdd={handleAddElement}
            onUpdate={handleUpdateElement}
            onDelete={handleDeleteElement}
            onMoveUp={(id) => handleMoveElement(id, 'up')}
            onMoveDown={(id) => handleMoveElement(id, 'down')}
          />
        ) : (
          <ExportPanel
            config={config}
            previewCanvas={previewCanvas || undefined}
          />
        )}
      </div>

      <div className={styles.preview}>
        <PreviewCanvas
          elements={config.elements}
          onCanvasReady={setPreviewCanvas}
        />
      </div>
    </div>
  );
}