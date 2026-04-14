// Image processing utilities for watch face creation

export interface ProcessedImage {
  data: Uint8Array;
  width: number;
  height: number;
  format: 'RGB565' | 'ARGB8888' | 'BMP';
}

// Convert canvas to RGB565 format (common in embedded devices)
export function canvasToRGB565(canvas: HTMLCanvasElement): ProcessedImage {
  const ctx = canvas.getContext('2d')!;
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const pixelCount = canvas.width * canvas.height;
  const rgb565Data = new Uint8Array(pixelCount * 2);
  
  for (let i = 0; i < pixelCount; i++) {
    const r = data[i * 4] >> 3;     // 5 bits
    const g = data[i * 4 + 1] >> 2; // 6 bits  
    const b = data[i * 4 + 2] >> 3; // 5 bits
    
    const rgb565 = (r << 11) | (g << 5) | b;
    rgb565Data[i * 2] = rgb565 & 0xFF;
    rgb565Data[i * 2 + 1] = (rgb565 >> 8) & 0xFF;
  }
  
  return {
    data: rgb565Data,
    width: canvas.width,
    height: canvas.height,
    format: 'RGB565'
  };
}

// Resize image maintaining aspect ratio
export async function resizeImage(
  file: File, 
  maxWidth: number, 
  maxHeight: number
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;
      
      // Calculate new dimensions
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width *= ratio;
        height *= ratio;
      }
      
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

// Create circular mask for round watch faces
export function applyCircularMask(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const size = Math.min(canvas.width, canvas.height);
  const maskedCanvas = document.createElement('canvas');
  maskedCanvas.width = size;
  maskedCanvas.height = size;
  
  const ctx = maskedCanvas.getContext('2d')!;
  
  // Create circular clip
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.clip();
  
  // Draw original image centered
  ctx.drawImage(
    canvas, 
    (canvas.width - size) / 2, 
    (canvas.height - size) / 2,
    size,
    size,
    0,
    0,
    size,
    size
  );
  
  return maskedCanvas;
}

// Compress image data using simple RLE (Run Length Encoding)
export function compressRLE(data: Uint8Array): Uint8Array {
  const compressed: number[] = [];
  let count = 1;
  let current = data[0];
  
  for (let i = 1; i < data.length; i++) {
    if (data[i] === current && count < 255) {
      count++;
    } else {
      compressed.push(count, current);
      current = data[i];
      count = 1;
    }
  }
  compressed.push(count, current);
  
  return new Uint8Array(compressed);
}

// Generate preview thumbnail
export async function generatePreview(
  elements: any[], 
  width: number = 240, 
  height: number = 240
): Promise<string> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  
  // Draw background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);
  
  // Draw elements (simplified)
  elements.forEach(el => {
    if (!el.visible) return;
    
    if (el.type === 'background' && el.image) {
      const img = new Image();
      img.src = el.image;
      ctx.drawImage(img, el.position.x, el.position.y, el.size?.width, el.size?.height);
    } else if (['hour', 'minute', 'second'].includes(el.type)) {
      // Draw hand
      ctx.save();
      ctx.translate(el.position.x, el.position.y);
      ctx.rotate(el.rotation || 0);
      ctx.fillStyle = el.color || '#FFFFFF';
      ctx.fillRect(-el.pivotX!, -el.pivotY!, el.size?.width, el.size?.height);
      ctx.restore();
    } else if (['date', 'month', 'weekday', 'steps', 'heart'].includes(el.type)) {
      ctx.fillStyle = el.color || '#FFFFFF';
      ctx.font = `${el.fontSize}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillText('00', el.position.x, el.position.y);
    }
  });
  
  return canvas.toDataURL('image/png');
}

// Validate image for watch face
export function validateImage(file: File): { valid: boolean; error?: string } {
  const maxSize = 500 * 1024; // 500KB
  const validTypes = ['image/png', 'image/jpeg', 'image/bmp'];
  
  if (!validTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid format. Use PNG, JPEG, or BMP' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'File too large. Max 500KB' };
  }
  
  return { valid: true };
}