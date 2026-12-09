import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { TaggedImageItem } from '../types/worksheet';
import { compressImageFile } from '../utils/storage';
import { MediaTagBox } from './MediaTagBox';

interface ExtraMediaSectionProps {
  images: TaggedImageItem[];
  suggestedTags: string[];
  onChange: (nextImages: TaggedImageItem[]) => void;
}

export const ExtraMediaSection: React.FC<ExtraMediaSectionProps> = ({
  images,
  suggestedTags,
  onChange,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;
    setError(null);
    try {
      const created: TaggedImageItem[] = [];
      for (const file of files) {
        const dataUrl = await compressImageFile(file);
        created.push({
          id: `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl,
          caption: '',
          tags: [],
          pins: [],
          sourceType: 'upload',
          createdAt: Date.now(),
        });
      }
      onChange([...images, ...created]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแนบรูปภาพได้');
    }
  };

  return (
    <section
      aria-label="แนบรูปภาพและแท็กเพิ่มเติม"
      className="mt-8 pt-6 border-t border-slate-200 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            แนบรูปภาพประกอบและแท็กส่วนประกอบเพิ่มเติม
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            นักเรียนสามารถแนบรูปภาพผลงาน ภาพถ่ายการสำรวจ หรือภาพประกอบเพิ่มเติม พร้อมปักหมุดแท็กคำอธิบายเพื่อรวมในไฟล์ PDF ได้
          </p>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleAddFiles}
            className="hidden"
            aria-label="เพิ่มรูปภาพประกอบใบงาน"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold hover:bg-teal-100 transition-colors cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-teal-700" aria-hidden="true" />
            <span>เพิ่มรูปภาพและแท็ก</span>
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-700 font-medium">
          {error}
        </p>
      )}

      {images.length > 0 && (
        <div className="space-y-4">
          {images.map((item, index) => (
            <div key={item.id} className="relative">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  รูปภาพประกอบที่ {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onChange(images.filter((img) => img.id !== item.id))}
                  className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-800 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>นำรูปนี้ออก</span>
                </button>
              </div>
              <MediaTagBox
                label={`รูปภาพประกอบที่ ${index + 1}`}
                value={item}
                suggestedTags={suggestedTags}
                allowSketch={true}
                compact={true}
                onChange={(updated) => {
                  if (!updated) {
                    onChange(images.filter((img) => img.id !== item.id));
                  } else {
                    onChange(images.map((img) => (img.id === item.id ? updated : img)));
                  }
                }}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
