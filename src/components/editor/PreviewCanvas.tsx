import { useEffect, useRef, useState } from 'react';
import { WatchFaceElement, MIBRO_AIR_CONFIG } from '../../types/watchface';
import styles from './PreviewCanvas.module.css';

interface PreviewCanvasProps {
  elements: WatchFaceElement[];
  width?: number;
  height?: number;
  onCanvasReady?: (canvas: HTMLCanvasElement) => void;
}

export default function PreviewCanvas({
  elements,
  width = MIBRO_AIR_CONFIG.width,
  height = MIBRO_AIR_CONFIG.height,
  onCanvasReady,
}: PreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    ctx.beginPath();
    ctx.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.clip();

    elements.forEach(element => {
      if (!element.visible) return;
      drawElement(ctx, element, currentTime, width, height);
    });

    onCanvasReady?.(canvas);
  }, [elements, currentTime, width, height, onCanvasReady]);

  const drawElement = (
    ctx: CanvasRenderingContext2D,
    el: WatchFaceElement,
    time: Date,
    w: number,
    h: number
  ) => {
    ctx.save();

    switch (el.type) {
      case 'background':
        if (el.image) {
          const img = new Image();
          img.src = el.image;
          ctx.drawImage(img, el.position.x, el.position.y, el.size?.width, el.size?.height);
        } else {
          ctx.fillStyle = '#1a1a1a';
          ctx.fillRect(0, 0, w, h);
        }
        break;

      case 'hour':
        drawHand(ctx, el, time.getHours() % 12 * 30 + time.getMinutes() * 0.5);
        break;

      case 'minute':
        drawHand(ctx, el, time.getMinutes() * 6 + time.getSeconds() * 0.1);
        break;

      case 'second':
        drawHand(ctx, el, time.getSeconds() * 6);
        break;

      case 'date':
        drawText(ctx, el, String(time.getDate()).padStart(2, '0'));
        break;

      case 'month':
        drawText(ctx, el, String(time.getMonth() + 1).padStart(2, '0'));
        break;

      case 'weekday':
        const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        drawText(ctx, el, days[time.getDay()]);
        break;

      case 'battery':
        drawBattery(ctx, el, 75);
        break;

      case 'steps':
        drawText(ctx, el, '8432');
        break;

      case 'heart':
        drawText(ctx, el, '72');
        break;
    }

    ctx.restore();
  };

  const drawHand = (
    ctx: CanvasRenderingContext2D,
    el: WatchFaceElement,
    angle: number
  ) => {
    ctx.translate(el.position.x, el.position.y);
    ctx.rotate((angle - 90) * Math.PI / 180);
    
    if (el.image) {
      const img = new Image();
      img.src = el.image;
      ctx.drawImage(img, -el.pivotX!, -el.pivotY!, el.size?.width, el.size?.height);
    } else {
      ctx.fillStyle = el.color || '#ffffff';
      ctx.fillRect(-el.pivotX!, -el.pivotY!, el.size?.width, el.size?.height);
      
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#ff0000';
      ctx.fill();
    }
  };

  const drawText = (
    ctx: CanvasRenderingContext2D,
    el: WatchFaceElement,
    text: string
  ) => {
    ctx.fillStyle = el.color || '#ffffff';
    ctx.font = `${el.fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, el.position.x, el.position.y);
  };

  const drawBattery = (
    ctx: CanvasRenderingContext2D,
    el: WatchFaceElement,
    level: number
  ) => {
    const { x, y } = el.position;
    const w = el.size?.width || 30;
    const h = el.size?.height || 15;
    
    ctx.strokeStyle = el.color || '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    
    ctx.fillStyle = el.color || '#ffffff';
    ctx.fillRect(x + w, y + h / 4, 3, h / 2);
    
    ctx.fillStyle = level > 20 ? '#00ff00' : '#ff0000';
    ctx.fillRect(x + 2, y + 2, (w - 4) * (level / 100), h - 4);
  };

  return (
    <div className={styles.container}>
      <div className={styles.toolbar}>
        <button 
          onClick={() => setIsPlaying(!isPlaying)}
          className={styles.playBtn}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play'}
        </button>
        <span className={styles.time}>
          {currentTime.toLocaleTimeString()}
        </span>
      </div>
      
      <div className={styles.canvasWrapper}>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className={styles.canvas}
          style={{ width: width * 1.5, height: height * 1.5 }}
        />
      </div>
      
      <div className={styles.info}>
        <span>{width} x {height} px</span>
        <span>Mibro Air</span>
      </div>
    </div>
  );
}