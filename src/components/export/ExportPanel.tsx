import { useState } from 'react';
import { WatchFaceConfig } from '../../types/watchface';
import { WatchFaceBinGenerator, downloadBin, downloadJSON } from './binGenerator';
import styles from './ExportPanel.module.css';

interface ExportPanelProps {
  config: WatchFaceConfig;
  previewCanvas?: HTMLCanvasElement;
}

export default function ExportPanel({ config, previewCanvas }: ExportPanelProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');

  const handleExportBin = async () => {
    setIsGenerating(true);
    setProgress('Generating binary file...');
    
    try {
      const generator = new WatchFaceBinGenerator(config);
      
      if (previewCanvas) {
        const ctx = previewCanvas.getContext('2d')!;
        const imageData = ctx.getImageData(0, 0, previewCanvas.width, previewCanvas.height);
      }
      
      const binData = await generator.generate();
      const filename = `${config.name.replace(/\s+/g, '_')}.bin`;
      downloadBin(binData, filename);
      
      setProgress('Binary file downloaded!');
    } catch (error) {
      setProgress(`Error: ${error}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportJSON = () => {
    const generator = new WatchFaceBinGenerator(config);
    const jsonData = generator.generateJSON();
    const filename = `${config.name.replace(/\s+/g, '_')}.json`;
    downloadJSON(jsonData, filename);
  };

  const handleExportPreview = () => {
    if (!previewCanvas) return;
    
    const link = document.createElement('a');
    link.download = `${config.name.replace(/\s+/g, '_')}_preview.png`;
    link.href = previewCanvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className={styles.panel}>
      <h3>Export Watch Face</h3>
      
      <div className={styles.info}>
        <div className={styles.infoRow}>
          <span>Name:</span>
          <span>{config.name || 'Untitled'}</span>
        </div>
        <div className={styles.infoRow}>
          <span>Resolution:</span>
          <span>{config.width} x {config.height}</span>
        </div>
        <div className={styles.infoRow}>
          <span>Elements:</span>
          <span>{config.elements.filter(e => e.visible).length}</span>
        </div>
      </div>

      <div className={styles.buttons}>
        <button 
          onClick={handleExportBin}
          disabled={isGenerating}
          className={styles.primaryBtn}
        >
          {isGenerating ? 'Generating...' : 'Download .bin File'}
        </button>
        
        <button 
          onClick={handleExportJSON}
          className={styles.secondaryBtn}
        >
          Download .json Config
        </button>
        
        <button 
          onClick={handleExportPreview}
          disabled={!previewCanvas}
          className={styles.secondaryBtn}
        >
          Save Preview Image
        </button>
      </div>

      {progress && (
        <div className={styles.progress}>{progress}</div>
      )}

      <div className={styles.help}>
        <h4>Installation Instructions:</h4>
        <ol>
          <li>Download the .bin file</li>
          <li>Connect your Mibro Air to your phone</li>
          <li>Open Mibro Fit app</li>
          <li>Go to Watch Face settings</li>
          <li>Select "Custom" and upload the .bin file</li>
        </ol>
        <p className={styles.warning}>
          ⚠️ Install at your own risk. Invalid files may cause issues.
        </p>
      </div>
    </div>
  );
}