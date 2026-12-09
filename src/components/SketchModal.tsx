import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Grid, Pen, RotateCcw, Save, Trash2, X } from 'lucide-react';

interface SketchModalProps {
  isOpen: boolean;
  title: string;
  initialImageUrl?: string;
  onClose: () => void;
  onSaveSketch: (dataUrl: string) => void;
}

const PEN_COLORS = [
  { name: 'หมึกดำ', value: '#0f172a' },
  { name: 'น้ำเงิน', value: '#1d4ed8' },
  { name: 'เขียวมรกต', value: '#0f766e' },
  { name: 'แดง', value: '#dc2626' },
  { name: 'ส้ม', value: '#d97706' },
];

export const SketchModal: React.FC<SketchModalProps> = ({
  isOpen,
  title,
  initialImageUrl,
  onClose,
  onSaveSketch,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [color, setColor] = useState('#0f172a');
  const [brushSize, setBrushSize] = useState<number>(3);
  const [isEraser, setIsEraser] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const historyRef = useRef<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [];

    if (initialImageUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const x = (canvas.width - w) / 2;
        const y = (canvas.height - h) / 2;
        ctx.drawImage(img, x, y, w, h);
        historyRef.current = [canvas.toDataURL('image/png')];
      };
      img.src = initialImageUrl;
    } else {
      historyRef.current = [canvas.toDataURL('image/png')];
    }
  }, [isOpen, initialImageUrl]);

  if (!isOpen) return null;

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isEraser ? '#ffffff' : color;
    ctx.lineWidth = isEraser ? brushSize * 5 : brushSize;
    setIsDrawing(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      historyRef.current.push(canvas.toDataURL('image/png'));
      if (historyRef.current.length > 25) {
        historyRef.current.shift();
      }
    }
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || historyRef.current.length <= 1) return;
    historyRef.current.pop();
    const prev = historyRef.current[historyRef.current.length - 1];
    const ctx = canvas.getContext('2d');
    if (!ctx || !prev) return;
    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
    };
    img.src = prev;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current.push(canvas.toDataURL('image/png'));
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    onSaveSketch(canvas.toDataURL('image/png'));
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sketch-modal-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-3xl overflow-hidden flex flex-col">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 id="sketch-modal-title" className="font-display text-base font-semibold text-slate-900">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างวาดภาพ"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEraser(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                !isEraser
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Pen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ปากกา</span>
            </button>
            <button
              type="button"
              onClick={() => setIsEraser(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                isEraser
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ยางลบ</span>
            </button>

            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-300">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => {
                    setColor(c.value);
                    setIsEraser(false);
                  }}
                  aria-label={`เลือกสี${c.name}`}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer transition-transform ${
                    color === c.value && !isEraser
                      ? 'border-slate-900 scale-110'
                      : 'border-white ring-1 ring-slate-300'
                  }`}
                  style={{ backgroundColor: c.value }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1 pl-2 border-l border-slate-300">
              {[
                { label: 'เล็ก', size: 2 },
                { label: 'กลาง', size: 4 },
                { label: 'ใหญ่', size: 7 },
              ].map((s) => (
                <button
                  key={s.size}
                  type="button"
                  onClick={() => setBrushSize(s.size)}
                  className={`px-2 py-1 rounded text-xs cursor-pointer ${
                    brushSize === s.size
                      ? 'bg-slate-900 text-white'
                      : 'bg-white text-slate-700 border border-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowGrid((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer ${
                showGrid
                  ? 'bg-teal-50 text-teal-800 border-teal-300'
                  : 'bg-white text-slate-600 border-slate-300'
              }`}
            >
              <Grid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ตารางช่วยวาด</span>
            </button>
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ย้อนกลับ</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-white text-rose-700 border border-rose-200 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>ล้างกระดาษ</span>
            </button>
          </div>
        </div>

        <div className="p-4 bg-slate-100 flex justify-center">
          <div className="relative w-full max-w-[720px] aspect-[16/10] bg-white rounded-lg border border-slate-300 overflow-hidden shadow-inner">
            {showGrid && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />
            )}
            <canvas
              ref={canvasRef}
              width={900}
              height={562}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full touch-none cursor-crosshair block"
            />
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800 cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>บันทึกภาพลงใบงาน</span>
          </button>
        </div>
      </div>
    </div>
  );
};
