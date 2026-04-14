// Binary file generator for Mibro/Wearfit watch faces
// Based on reverse engineering of the Wearfit v2 format

import { WatchFaceConfig, WatchFaceElement } from '../../types/watchface';
import { canvasToRGB565, ProcessedImage } from '../../utils/imageProcessor';

// Binary structure for Wearfit v2 format
interface BinHeader {
  magic: number;        // 4 bytes: 'W' 'F' 'T' 'B' or similar
  version: number;      // 4 bytes: format version
  width: number;        // 2 bytes: screen width
  height: number;       // 2 bytes: screen height
  elementCount: number; // 4 bytes: number of elements
  dataOffset: number;   // 4 bytes: offset to image data
  reserved: number;     // 4 bytes: reserved for future use
}

interface ElementHeader {
  type: number;         // 4 bytes: element type ID
  x: number;            // 2 bytes: X position
  y: number;            // 2 bytes: Y position
  width: number;        // 2 bytes: width
  height: number;       // 2 bytes: height
  dataOffset: number;   // 4 bytes: offset to element data
  dataSize: number;     // 4 bytes: size of element data
  flags: number;        // 4 bytes: element flags
}

// Element type IDs for Wearfit v2
const ELEMENT_TYPE_IDS: Record<string, number> = {
  background: 0x01,
  hour: 0x10,
  minute: 0x11,
  second: 0x12,
  date: 0x20,
  month: 0x21,
  weekday: 0x22,
  battery: 0x30,
  steps: 0x31,
  heart: 0x32,
};

export class WatchFaceBinGenerator {
  private config: WatchFaceConfig;
  private imageData: Map<string, ProcessedImage> = new Map();
  
  constructor(config: WatchFaceConfig) {
    this.config = config;
  }
  
  // Add image data for an element
  addImage(elementId: string, image: ProcessedImage) {
    this.imageData.set(elementId, image);
  }
  
  // Generate the binary file
  async generate(): Promise<Uint8Array> {
    const elements = this.config.elements.filter(e => e.visible);
    const chunks: Uint8Array[] = [];
    
    // Calculate offsets
    const headerSize = 24; // BinHeader size
    const elementTableSize = elements.length * 24; // ElementHeader size * count
    const dataOffset = headerSize + elementTableSize;
    
    // Build header
    const header = this.buildHeader(elements.length, dataOffset);
    chunks.push(header);
    
    // Build element table
    let currentDataOffset = dataOffset;
    const elementDataChunks: Uint8Array[] = [];
    
    elements.forEach(el => {
      const img = this.imageData.get(el.id);
      const dataSize = img ? img.data.length : 0;
      
      const elHeader = this.buildElementHeader(el, currentDataOffset, dataSize);
      chunks.push(elHeader);
      
      if (img) {
        elementDataChunks.push(img.data);
        currentDataOffset += dataSize;
      }
    });
    
    // Combine all chunks
    const totalSize = chunks.reduce((sum, c) => sum + c.length, 0) + 
                      elementDataChunks.reduce((sum, c) => sum + c.length, 0);
    
    const result = new Uint8Array(totalSize);
    let offset = 0;
    
    chunks.forEach(chunk => {
      result.set(chunk, offset);
      offset += chunk.length;
    });
    
    elementDataChunks.forEach(chunk => {
      result.set(chunk, offset);
      offset += chunk.length;
    });
    
    return result;
  }
  
  private buildHeader(elementCount: number, dataOffset: number): Uint8Array {
    const header = new Uint8Array(24);
    const view = new DataView(header.buffer);
    
    // Magic: "WFTB" (WearFit Binary)
    header[0] = 0x57; // 'W'
    header[1] = 0x46; // 'F'
    header[2] = 0x54; // 'T'
    header[3] = 0x42; // 'B'
    
    view.setUint32(4, 0x00020000, true); // Version 2.0
    view.setUint16(8, this.config.width, true);
    view.setUint16(10, this.config.height, true);
    view.setUint32(12, elementCount, true);
    view.setUint32(16, dataOffset, true);
    view.setUint32(20, 0, true); // Reserved
    
    return header;
  }
  
  private buildElementHeader(
    element: WatchFaceElement, 
    dataOffset: number, 
    dataSize: number
  ): Uint8Array {
    const header = new Uint8Array(24);
    const view = new DataView(header.buffer);
    
    const typeId = ELEMENT_TYPE_IDS[element.type] || 0xFF;
    
    view.setUint32(0, typeId, true);
    view.setUint16(4, element.position.x, true);
    view.setUint16(6, element.position.y, true);
    view.setUint16(8, element.size?.width || 0, true);
    view.setUint16(10, element.size?.height || 0, true);
    view.setUint32(12, dataOffset, true);
    view.setUint32(16, dataSize, true);
    view.setUint32(20, element.visible ? 1 : 0, true);
    
    return header;
  }
  
  // Generate JSON configuration file
  generateJSON(): object {
    return {
      name: this.config.name,
      author: this.config.author,
      version: this.config.version,
      device: 'Mibro Air',
      resolution: `${this.config.width}x${this.config.height}`,
      format: 'wearfit_v2',
      elements: this.config.elements
        .filter(e => e.visible)
        .map(e => ({
          type: e.type,
          x: e.position.x,
          y: e.position.y,
          width: e.size?.width,
          height: e.size?.height,
          color: e.color,
          fontSize: e.fontSize,
        })),
    };
  }
}

// Alternative: Simple BMP-based format for easier compatibility
export async function generateSimpleBin(
  config: WatchFaceConfig,
  canvas: HTMLCanvasElement
): Promise<Uint8Array> {
  // Convert canvas to RGB565
  const imageData = canvasToRGB565(canvas);
  
  // Create simple header
  const header = new Uint8Array(16);
  const view = new DataView(header.buffer);
  
  view.setUint32(0, 0x57464143, true); // "WFAC" magic
  view.setUint16(4, config.width, true);
  view.setUint16(6, config.height, true);
  view.setUint32(8, imageData.data.length, true);
  view.setUint32(12, 16, true); // Header size
  
  // Combine header and data
  const result = new Uint8Array(header.length + imageData.data.length);
  result.set(header, 0);
  result.set(imageData.data, header.length);
  
  return result;
}

// Download binary file
export function downloadBin(data: Uint8Array, filename: string) {
  const blob = new Blob([data], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// Download JSON file
export function downloadJSON(data: object, filename: string) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}