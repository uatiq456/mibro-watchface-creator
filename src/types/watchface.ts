export type ElementType = 'background' | 'hour' | 'minute' | 'second' | 'date' | 'month' | 'weekday' | 'battery' | 'steps' | 'heart';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface WatchFaceElement {
  id: string;
  type: ElementType;
  position: Position;
  size?: Size;
  image?: string;
  color?: string;
  fontSize?: number;
  visible: boolean;
  pivotX?: number;
  pivotY?: number;
  digits?: number;
}

export interface WatchFaceConfig {
  width: number;
  height: number;
  name: string;
  author: string;
  version: string;
  elements: WatchFaceElement[];
  preview?: string;
}

export const MIBRO_AIR_CONFIG = {
  width: 240,
  height: 240,
  format: 'wearfit_v2',
  maxFileSize: 500 * 1024,
};

export const ELEMENT_TEMPLATES: Record<ElementType, Partial<WatchFaceElement>> = {
  background: {
    type: 'background',
    position: { x: 0, y: 0 },
    size: { width: 240, height: 240 },
    visible: true,
  },
  hour: {
    type: 'hour',
    position: { x: 120, y: 120 },
    size: { width: 100, height: 20 },
    pivotX: 10,
    pivotY: 10,
    visible: true,
  },
  minute: {
    type: 'minute',
    position: { x: 120, y: 120 },
    size: { width: 140, height: 16 },
    pivotX: 8,
    pivotY: 8,
    visible: true,
  },
  second: {
    type: 'second',
    position: { x: 120, y: 120 },
    size: { width: 160, height: 8 },
    pivotX: 4,
    pivotY: 4,
    visible: true,
  },
  date: {
    type: 'date',
    position: { x: 120, y: 180 },
    fontSize: 24,
    color: '#FFFFFF',
    visible: true,
  },
  month: {
    type: 'month',
    position: { x: 80, y: 180 },
    fontSize: 20,
    color: '#FFFFFF',
    visible: true,
  },
  weekday: {
    type: 'weekday',
    position: { x: 160, y: 180 },
    fontSize: 20,
    color: '#FFFFFF',
    visible: true,
  },
  battery: {
    type: 'battery',
    position: { x: 200, y: 20 },
    size: { width: 30, height: 15 },
    visible: true,
  },
  steps: {
    type: 'steps',
    position: { x: 60, y: 200 },
    fontSize: 18,
    color: '#00FF00',
    visible: true,
  },
  heart: {
    type: 'heart',
    position: { x: 180, y: 200 },
    fontSize: 18,
    color: '#FF0000',
    visible: true,
  },
};