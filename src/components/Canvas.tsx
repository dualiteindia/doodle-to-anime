import React, { useRef, useEffect, useState } from 'react';
import { Point } from '../types';

interface CanvasProps {
  width: number;
  height: number;
  color: string;
  lineWidth: number;
  isEraser: boolean;
  onHistoryChange: (hasHistory: boolean) => void;
  triggerClear: number; // Increment to trigger clear
  triggerUndo: number; // Increment to trigger undo
  onCanvasReady: (canvas: HTMLCanvasElement) => void;
}

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  color,
  lineWidth,
  isEraser,
  onHistoryChange,
  triggerClear,
  triggerUndo,
  onCanvasReady,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [prevPoint, setPrevPoint] = useState<Point | null>(null);
  
  // History management
  const historyRef = useRef<ImageData[]>([]);
  
  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = width;
    canvas.height = height;
    
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      saveToHistory(); // Save initial blank state
      onCanvasReady(canvas);
    }
  }, [width, height]);

  // Handle Clear
  useEffect(() => {
    if (triggerClear === 0) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      saveToHistory();
    }
  }, [triggerClear]);

  // Handle Undo
  useEffect(() => {
    if (triggerUndo === 0) return;
    undo();
  }, [triggerUndo]);

  const saveToHistory = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      // Limit history size to 20 steps to save memory
      if (historyRef.current.length > 20) {
        historyRef.current.shift();
      }
      historyRef.current.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
      onHistoryChange(historyRef.current.length > 1);
    }
  };

  const undo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx && historyRef.current.length > 1) {
      historyRef.current.pop(); // Remove current state
      const previousState = historyRef.current[historyRef.current.length - 1];
      ctx.putImageData(previousState, 0, 0);
      onHistoryChange(historyRef.current.length > 1);
    }
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX, clientY;

    if ('touches' in e) {
      if (e.touches.length === 0) return null;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent default to stop scrolling on touch devices
    if ('touches' in e) {
       // Note: e.preventDefault() cannot be called here for touchstart if listener is passive (React default)
       // We handle scrolling prevention via CSS touch-action: none
    }
    
    const point = getCoordinates(e);
    if (!point) return;

    setIsDrawing(true);
    setPrevPoint(point);
    
    // Draw a single dot
    draw(point, point);
  };

  const draw = (start: Point, end: Point) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = isEraser ? '#ffffff' : color;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  };

  const continueDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !prevPoint) return;
    
    const currentPoint = getCoordinates(e);
    if (!currentPoint) return;

    draw(prevPoint, currentPoint);
    setPrevPoint(currentPoint);
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setPrevPoint(null);
      saveToHistory();
    }
  };

  return (
    <div className="relative shadow-xl rounded-2xl overflow-hidden bg-white border border-gray-100">
      <canvas
        ref={canvasRef}
        className="block touch-none cursor-crosshair"
        style={{ touchAction: 'none', width: '100%', maxWidth: '100%', height: 'auto' }}
        onMouseDown={startDrawing}
        onMouseMove={continueDrawing}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={continueDrawing}
        onTouchEnd={stopDrawing}
      />
    </div>
  );
};
