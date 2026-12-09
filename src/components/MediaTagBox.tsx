import React, { useRef, useState } from 'react';
import { ImagePlus, MapPin, PenTool, Plus, Tag, Trash2, Upload, X } from 'lucide-react';
import { TaggedImageItem } from '../types/worksheet';
import { compressImageFile } from '../utils/storage';
import { addPinToImage, removePinFromImage, toggleTagOnImage } from '../utils/worksheetLogic';
import { SketchModal } from './SketchModal';

interface MediaTagBoxProps {
  label: string;
  helperText?: string;
  value: TaggedImageItem | null;
  suggestedTags?: string[];
  allowSketch?: boolean;
  onChange: (next: TaggedImageItem | null) => void;
  compact?: boolean;
}

export const MediaTagBox: React.FC<MediaTagBoxProps> = ({
  label,
  helperText,
  value,
  suggestedTags = [],
  allowSketch = true,
  onChange,
  compact = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const imgContainerRef = useRef<HTMLDivElement | null>(null);
  const [isSketchOpen, setIsSketchOpen] = useState(false);
  const [isPinMode, setIsPinMode] = useState(false);
  const [pendingPinCoords, setPendingPinCoords] = useState<{ x: number; y: number } | null>(null);
  const [pinLabelInput, setPinLabelInput] = useState('');
  const [customTagInput, setCustomTagInput] = useState('');
  const [imgError, setImgError] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const dataUrl = await compressImageFile(file);
      setImgError(false);
      onChange({
        id: `img-${Date.now()}`,
        dataUrl,
        caption: value?.caption ?? '',
        tags: value?.tags ?? [],
        pins: value?.pins ?? [],
        sourceType: 'upload',
        createdAt: Date.now(),
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'ไม่สามารถอัปโหลดรูปภาพได้');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveSketch = (dataUrl: string) => {
    setImgError(false);
    onChange({
      id: `sketch-${Date.now()}`,
      dataUrl,
      caption: value?.caption ?? '',
      tags: value?.tags ?? [],
      pins: value?.pins ?? [],
      sourceType: 'sketch',
      createdAt: Date.now(),
    });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPinMode || !value || !imgContainerRef.current) return;
    const rect = imgContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setPendingPinCoords({
      x: Math.max(2, Math.min(98, Number(x.toFixed(1)))),
      y: Math.max(2, Math.min(98, Number(y.toFixed(1)))),
    });
    setPinLabelInput('');
  };

  const handleConfirmPin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!value || !pendingPinCoords || !pinLabelInput.trim()) return;
    const updated = addPinToImage(value, {
      x: pendingPinCoords.x,
      y: pendingPinCoords.y,
      label: pinLabelInput.trim(),
    });
    onChange(updated);
    setPendingPinCoords(null);
    setPinLabelInput('');
  };

  const handleAddCustomTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value || !customTagInput.trim()) return;
    if (!value.tags.includes(customTagInput.trim())) {
      onChange({ ...value, tags: [...value.tags, customTagInput.trim()] });
    }
    setCustomTagInput('');
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          {helperText && <p className="text-xs text-slate-500 mt-0.5">{helperText}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
            aria-label={`อัปโหลดรูปภาพสำหรับ ${label}`}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
            <span>{isUploading ? 'กำลังประมวลผล...' : value ? 'เปลี่ยนรูปภาพ' : 'แนบรูปภาพ'}</span>
          </button>

          {allowSketch && (
            <button
              type="button"
              onClick={() => setIsSketchOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer whitespace-nowrap"
            >
              <PenTool className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
              <span>{value ? 'วาดเพิ่มเติม' : 'วาดภาพ / ร่างผัง'}</span>
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-rose-700 font-medium">
          {uploadError}
        </p>
      )}

      {!value ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={`w-full rounded-lg border-2 border-dashed border-slate-300 bg-white hover:border-teal-600 hover:bg-teal-50/30 transition-colors flex flex-col items-center justify-center text-center cursor-pointer ${
            compact ? 'py-6 px-4' : 'py-10 px-4'
          }`}
        >
          <ImagePlus className="w-7 h-7 text-slate-400 mb-2" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700">
            คลิกเพื่อเลือกรูปภาพจากเครื่อง (JPG, PNG)
          </span>
          <span className="text-xs text-slate-500 mt-1">
            {allowSketch
              ? 'หรือกดปุ่ม "วาดภาพ / ร่างผัง" ด้านบน และสามารถปักหมุดแท็กส่วนประกอบบนภาพได้'
              : 'สามารถปักหมุดแท็กคำอธิบายบนภาพได้หลังแนบรูป'}
          </span>
        </button>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setIsPinMode((prev) => !prev);
                setPendingPinCoords(null);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                isPinMode
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-teal-50 text-teal-900 border-teal-200 hover:bg-teal-100'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isPinMode ? 'กำลังเปิดโหมดปักหมุด (คลิกบนภาพ)' : 'ปักหมุดแท็กบนรูปภาพ'}</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 tabular-nums">
                หมุดแท็กบนภาพ: {value.pins.length} จุด
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsPinMode(false);
                  setPendingPinCoords(null);
                  onChange(null);
                }}
                aria-label={`ลบรูปภาพ ${label}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-800 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ลบรูป</span>
              </button>
            </div>
          </div>

          <div
            ref={imgContainerRef}
            onClick={handleImageClick}
            className={`relative rounded-lg border border-slate-300 bg-white overflow-hidden select-none ${
              isPinMode ? 'cursor-crosshair ring-2 ring-teal-500' : ''
            }`}
          >
            {imgError ? (
              <div className="py-12 px-4 flex flex-col items-center justify-center text-slate-500 bg-slate-100">
                <ImagePlus className="w-8 h-8 text-slate-400 mb-2" aria-hidden="true" />
                <span className="text-sm font-medium">ไม่สามารถแสดงผลรูปภาพได้</span>
              </div>
            ) : (
              <img
                src={value.dataUrl}
                alt={value.caption || label}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`w-full object-contain bg-white mx-auto block ${
                  compact ? 'max-h-56' : 'max-h-80'
                }`}
              />
            )}

            {value.pins.map((pin, idx) => (
              <div
                key={pin.id}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-10 group"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-1">
                  <span className="w-6 h-6 rounded-full bg-teal-700 text-white border-2 border-white shadow-md flex items-center justify-center text-xs font-bold tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-900/85 text-white text-xs font-medium whitespace-nowrap shadow-sm">
                    {pin.label}
                  </span>
                </div>
              </div>
            ))}

            {pendingPinCoords && (
              <div
                style={{ left: `${pendingPinCoords.x}%`, top: `${pendingPinCoords.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              >
                <span className="w-6 h-6 rounded-full bg-amber-500 text-white border-2 border-white shadow flex items-center justify-center text-xs font-bold">
                  +
                </span>
              </div>
            )}
          </div>

          {pendingPinCoords && (
            <form
              onSubmit={handleConfirmPin}
              className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center gap-2"
            >
              <label
                htmlFor={`pin-input-${value.id}`}
                className="text-xs font-semibold text-amber-900 shrink-0"
              >
                ชื่อจุดแท็กบนภาพ:
              </label>
              <input
                id={`pin-input-${value.id}`}
                type="text"
                autoFocus
                value={pinLabelInput}
                onChange={(e) => setPinLabelInput(e.target.value)}
                placeholder="เช่น มอเตอร์ไร้แปรงถ่าน, ด้ามจับฉนวน"
                className="flex-1 rounded-md border border-amber-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-md bg-teal-700 text-white text-xs font-medium hover:bg-teal-800 cursor-pointer"
                >
                  ปักหมุด
                </button>
                <button
                  type="button"
                  onClick={() => setPendingPinCoords(null)}
                  className="px-2.5 py-1.5 rounded-md bg-white border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  ยกเลิก
                </button>
              </div>
            </form>
          )}

          {value.pins.length > 0 && (
            <div className="bg-white rounded-lg border border-slate-200 p-2.5">
              <p className="text-xs font-semibold text-slate-700 mb-1.5">รายการหมุดแท็กบนรูปภาพ</p>
              <div className="flex flex-wrap gap-2">
                {value.pins.map((pin, idx) => (
                  <div
                    key={pin.id}
                    className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded-md border border-slate-200"
                  >
                    <span className="font-bold text-teal-800 tabular-nums">{idx + 1}.</span>
                    <span>{pin.label}</span>
                    <button
                      type="button"
                      onClick={() => onChange(removePinFromImage(value, pin.id))}
                      aria-label={`ลบแท็ก ${pin.label}`}
                      className="text-slate-400 hover:text-rose-700 cursor-pointer ml-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2.5">
            <div>
              <label
                htmlFor={`caption-${value.id}`}
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                คำอธิบายรูปภาพ
              </label>
              <input
                id={`caption-${value.id}`}
                type="text"
                value={value.caption}
                onChange={(e) => onChange({ ...value, caption: e.target.value })}
                placeholder="พิมพ์คำอธิบายหรือชื่ออุปกรณ์ในภาพ..."
                className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
              />
            </div>

            <div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 mb-1.5">
                <Tag className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                <span>แท็กกำกับรูปภาพ</span>
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {suggestedTags.map((tag) => {
                  const active = value.tags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onChange(toggleTagOnImage(value, tag))}
                      className={`px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-teal-500'
                      }`}
                    >
                      {active ? `✓ ${tag}` : `+ ${tag}`}
                    </button>
                  );
                })}
                {value.tags
                  .filter((t) => !suggestedTags.includes(t))
                  .map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => onChange(toggleTagOnImage(value, tag))}
                      className="px-2.5 py-1 rounded-md text-xs border bg-teal-700 text-white border-teal-700 cursor-pointer"
                    >
                      ✓ {tag} ×
                    </button>
                  ))}
              </div>

              <form onSubmit={handleAddCustomTag} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={customTagInput}
                  onChange={(e) => setCustomTagInput(e.target.value)}
                  placeholder="เพิ่มแท็กเอง เช่น เซนเซอร์วัดความชื้น"
                  aria-label="เพิ่มแท็กกำกับรูปภาพเอง"
                  className="flex-1 rounded-md border border-slate-300 px-2.5 py-1 text-xs text-slate-900 focus:outline-none focus:border-teal-600"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-800 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>เพิ่มแท็ก</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <SketchModal
        isOpen={isSketchOpen}
        title={`วาดภาพ / ร่างผัง · ${label}`}
        initialImageUrl={value?.dataUrl}
        onClose={() => setIsSketchOpen(false)}
        onSaveSketch={handleSaveSketch}
      />
    </div>
  );
};
