import React from 'react';
import {
  StudentProfile,
  TaggedImageItem,
  WorksheetDefinition,
  WorksheetResponse,
} from '../types/worksheet';
import { ExtraMediaSection } from './ExtraMediaSection';
import { MediaTagBox } from './MediaTagBox';

interface WorksheetRendererProps {
  definition: WorksheetDefinition;
  response: WorksheetResponse;
  profile: StudentProfile;
  onFieldChange: (key: string, value: string) => void;
  onMediaChange: (slotKey: string, value: TaggedImageItem | null) => void;
  onExtraImagesChange: (images: TaggedImageItem[]) => void;
}

const QuestionHeader: React.FC<{ num: string; title: string }> = ({ num, title }) => (
  <div className="flex items-start gap-3 mb-2.5">
    <span className="w-7 h-7 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-display text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
      {num}
    </span>
    <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">{title}</h3>
  </div>
);

const LinedTextarea: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  placeholder?: string;
}> = ({ id, label, value, onChange, rows = 4, placeholder }) => (
  <div>
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <textarea
      id={id}
      rows={rows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder ?? 'พิมพ์คำตอบของนักเรียนที่นี่...'}
      className="worksheet-textarea w-full rounded-lg border border-slate-300 bg-white px-3.5 pb-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100 resize-y"
    />
  </div>
);

export const WorksheetRenderer: React.FC<WorksheetRendererProps> = ({
  definition,
  response,
  profile,
  onFieldChange,
  onMediaChange,
  onExtraImagesChange,
}) => {
  const f = (key: string) => response.fields[key] ?? '';
  const m = (key: string) => response.mediaSlots[key] ?? null;

  const renderBody = () => {
    switch (definition.id) {
      case 'ws-1-1':
        return (
          <div className="space-y-6">
            <div>
              <QuestionHeader
                num="1"
                title="นักเรียนสืบค้นและระบุเทคโนโลยีที่นำไปใช้แก้ปัญหาด้านสิ่งแวดล้อม"
              />
              <LinedTextarea
                id="ws11-q1"
                label="เทคโนโลยีที่นำไปใช้แก้ปัญหาด้านสิ่งแวดล้อม"
                value={f('q1')}
                onChange={(v) => onFieldChange('q1', v)}
                rows={4}
              />
            </div>

            <div className="space-y-4">
              <QuestionHeader num="2" title="นักเรียนวิเคราะห์เทคโนโลยีที่นำไปใช้แก้ปัญหา" />
              <div className="pl-2 sm:pl-10 space-y-4">
                <div>
                  <label
                    htmlFor="ws11-q2-1"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    1) สาเหตุของปัญหา
                  </label>
                  <LinedTextarea
                    id="ws11-q2-1"
                    label="สาเหตุของปัญหา"
                    value={f('q2_1')}
                    onChange={(v) => onFieldChange('q2_1', v)}
                    rows={3}
                  />
                </div>
                <div>
                  <label
                    htmlFor="ws11-q2-2"
                    className="block text-sm font-medium text-slate-800 mb-1.5"
                  >
                    2) ปัญหาที่พบเจอหลังใช้เทคโนโลยีแก้ปัญหา
                  </label>
                  <LinedTextarea
                    id="ws11-q2-2"
                    label="ปัญหาที่พบเจอหลังใช้เทคโนโลยีแก้ปัญหา"
                    value={f('q2_2')}
                    onChange={(v) => onFieldChange('q2_2', v)}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div>
              <QuestionHeader
                num="3"
                title="วิเคราะห์ผลกระทบข้อดีและข้อจำกัดต่อชีวิต สังคม และสิ่งแวดล้อม"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 rounded-xl overflow-hidden">
                <div className="border-b md:border-b-0 md:border-r border-slate-300 flex flex-col">
                  <div className="bg-emerald-50 border-b border-slate-300 px-4 py-2.5 text-center font-display text-sm font-semibold text-emerald-950">
                    ข้อดี
                  </div>
                  <div className="p-3 bg-white flex-1">
                    <LinedTextarea
                      id="ws11-q3-pros"
                      label="ข้อดีต่อชีวิต สังคม และสิ่งแวดล้อม"
                      value={f('q3_pros')}
                      onChange={(v) => onFieldChange('q3_pros', v)}
                      rows={6}
                      placeholder="ระบุข้อดีต่อชีวิต สังคม และสิ่งแวดล้อม..."
                    />
                  </div>
                </div>
                <div className="flex flex-col">
                  <div className="bg-orange-50 border-b border-slate-300 px-4 py-2.5 text-center font-display text-sm font-semibold text-orange-950">
                    ข้อจำกัด
                  </div>
                  <div className="p-3 bg-white flex-1">
                    <LinedTextarea
                      id="ws11-q3-cons"
                      label="ข้อจำกัดต่อชีวิต สังคม และสิ่งแวดล้อม"
                      value={f('q3_cons')}
                      onChange={(v) => onFieldChange('q3_cons', v)}
                      rows={6}
                      placeholder="ระบุข้อจำกัดหรือผลกระทบที่ต้องระวัง..."
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'ws-1-2':
        return (
          <div className="space-y-6">
            <div>
              <QuestionHeader num="1" title="เทคโนโลยีกับการเกษตร" />
              <LinedTextarea
                id="ws12-q1"
                label="เทคโนโลยีกับการเกษตร"
                value={f('q1')}
                onChange={(v) => onFieldChange('q1', v)}
                rows={5}
              />
            </div>
            <div>
              <QuestionHeader num="2" title="เทคโนโลยีกับการศึกษา" />
              <LinedTextarea
                id="ws12-q2"
                label="เทคโนโลยีกับการศึกษา"
                value={f('q2')}
                onChange={(v) => onFieldChange('q2', v)}
                rows={5}
              />
            </div>
            <div>
              <QuestionHeader num="3" title="เทคโนโลยีกับการแพทย์และสาธารณสุข" />
              <LinedTextarea
                id="ws12-q3"
                label="เทคโนโลยีกับการแพทย์และสาธารณสุข"
                value={f('q3')}
                onChange={(v) => onFieldChange('q3', v)}
                rows={5}
              />
            </div>
          </div>
        );

      case 'ws-1-3':
        return (
          <div className="space-y-6">
            <div>
              <QuestionHeader
                num="1"
                title="นักเรียนสืบค้นและระบุเทคโนโลยีที่ตนเองสนใจนำไปใช้แก้ปัญหา"
              />
              <LinedTextarea
                id="ws13-q1"
                label="เทคโนโลยีที่ตนเองสนใจนำไปใช้แก้ปัญหา"
                value={f('q1')}
                onChange={(v) => onFieldChange('q1', v)}
                rows={3}
              />
            </div>

            <div className="space-y-4">
              <QuestionHeader
                num="2"
                title="ร่างภาพและอธิบายความสัมพันธ์ของเทคโนโลยีกับเทคโนโลยีพื้นฐาน 4 ด้าน"
              />

              <MediaTagBox
                label="ร่างภาพเทคโนโลยี (ตรงกลางแผนภาพ)"
                helperText="วาดร่างเทคโนโลยีที่สนใจ หรือแนบรูปแล้วปักหมุดแท็กส่วนประกอบ"
                value={m('center_sketch')}
                suggestedTags={definition.suggestedImageTags}
                allowSketch={true}
                onChange={(val) => onMediaChange('center_sketch', val)}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
                  <label
                    htmlFor="ws13-bio"
                    className="block font-display text-sm font-semibold text-sky-950 mb-2 underline underline-offset-4 decoration-sky-400"
                  >
                    1) เทคโนโลยีชีวภาพ
                  </label>
                  <LinedTextarea
                    id="ws13-bio"
                    label="ความสัมพันธ์กับเทคโนโลยีชีวภาพ"
                    value={f('bio_tech')}
                    onChange={(v) => onFieldChange('bio_tech', v)}
                    rows={4}
                  />
                </div>

                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
                  <label
                    htmlFor="ws13-nano"
                    className="block font-display text-sm font-semibold text-sky-950 mb-2 underline underline-offset-4 decoration-sky-400"
                  >
                    2) นาโนเทคโนโลยี
                  </label>
                  <LinedTextarea
                    id="ws13-nano"
                    label="ความสัมพันธ์กับนาโนเทคโนโลยี"
                    value={f('nano_tech')}
                    onChange={(v) => onFieldChange('nano_tech', v)}
                    rows={4}
                  />
                </div>

                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
                  <label
                    htmlFor="ws13-material"
                    className="block font-display text-sm font-semibold text-sky-950 mb-2 underline underline-offset-4 decoration-sky-400"
                  >
                    3) เทคโนโลยีวัสดุศาสตร์ พลังงาน และสิ่งแวดล้อม
                  </label>
                  <LinedTextarea
                    id="ws13-material"
                    label="ความสัมพันธ์กับเทคโนโลยีวัสดุศาสตร์ พลังงาน และสิ่งแวดล้อม"
                    value={f('material_energy_tech')}
                    onChange={(v) => onFieldChange('material_energy_tech', v)}
                    rows={4}
                  />
                </div>

                <div className="rounded-xl border border-sky-200 bg-sky-50/40 p-4">
                  <label
                    htmlFor="ws13-ict"
                    className="block font-display text-sm font-semibold text-sky-950 mb-2 underline underline-offset-4 decoration-sky-400"
                  >
                    4) เทคโนโลยีสารสนเทศ การสื่อสาร และดิจิทัล
                  </label>
                  <LinedTextarea
                    id="ws13-ict"
                    label="ความสัมพันธ์กับเทคโนโลยีสารสนเทศ การสื่อสาร และดิจิทัล"
                    value={f('ict_digital_tech')}
                    onChange={(v) => onFieldChange('ict_digital_tech', v)}
                    rows={4}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 'act-2-1': {
        const selectedAspects = (f('q2_2_aspects') || '').split(',').filter(Boolean);
        const toggleAspect = (aspect: string) => {
          const next = selectedAspects.includes(aspect)
            ? selectedAspects.filter((a) => a !== aspect)
            : [...selectedAspects, aspect];
          onFieldChange('q2_2_aspects', next.join(','));
        };

        return (
          <div className="space-y-7">
            <div className="space-y-4">
              <QuestionHeader num="1" title="เลือกและกำหนดประเด็นเกี่ยวกับปัญหา" />
              <div className="pl-2 sm:pl-10 space-y-3">
                <div>
                  <label htmlFor="a21-q11" className="block text-sm font-medium text-slate-800 mb-1">
                    1) ปัญหาที่พบ คือ
                  </label>
                  <LinedTextarea
                    id="a21-q11"
                    label="ปัญหาที่พบ"
                    value={f('q1_1')}
                    onChange={(v) => onFieldChange('q1_1', v)}
                    rows={2}
                  />
                </div>
                <div>
                  <label htmlFor="a21-q12" className="block text-sm font-medium text-slate-800 mb-1">
                    2) ใครได้รับผลกระทบจากปัญหาที่เกิดขึ้น
                  </label>
                  <LinedTextarea
                    id="a21-q12"
                    label="ผู้ได้รับผลกระทบ"
                    value={f('q1_2')}
                    onChange={(v) => onFieldChange('q1_2', v)}
                    rows={2}
                  />
                </div>
                <div>
                  <label htmlFor="a21-q13" className="block text-sm font-medium text-slate-800 mb-1">
                    3) ความรุนแรงหรือผลกระทบที่เกิดขึ้น คือ
                  </label>
                  <LinedTextarea
                    id="a21-q13"
                    label="ความรุนแรงหรือผลกระทบ"
                    value={f('q1_3')}
                    onChange={(v) => onFieldChange('q1_3', v)}
                    rows={2}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <QuestionHeader num="2" title="วิเคราะห์และหาสาเหตุของปัญหา" />
              <div className="pl-2 sm:pl-10 space-y-3">
                <div>
                  <label htmlFor="a21-q21" className="block text-sm font-medium text-slate-800 mb-1">
                    1) สาเหตุหลักของปัญหา คือ
                  </label>
                  <LinedTextarea
                    id="a21-q21"
                    label="สาเหตุหลักของปัญหา"
                    value={f('q2_1')}
                    onChange={(v) => onFieldChange('q2_1', v)}
                    rows={2}
                  />
                </div>
                <div>
                  <span className="block text-sm font-medium text-slate-800 mb-2">
                    2) ปัญหานี้เกี่ยวข้องกับด้านใดบ้าง (เศรษฐกิจ / สังคม / วัฒนธรรม / สิ่งแวดล้อม)
                  </span>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {['ด้านเศรษฐกิจ', 'ด้านสังคม', 'ด้านวัฒนธรรม', 'ด้านสิ่งแวดล้อม'].map((asp) => {
                      const checked = selectedAspects.includes(asp);
                      return (
                        <button
                          key={asp}
                          type="button"
                          onClick={() => toggleAspect(asp)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-teal-700 text-white border-teal-700'
                              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {checked ? `☑ ${asp}` : `☐ ${asp}`}
                        </button>
                      );
                    })}
                  </div>
                  <LinedTextarea
                    id="a21-q22"
                    label="คำอธิบายด้านที่เกี่ยวข้อง"
                    value={f('q2_2_detail')}
                    onChange={(v) => onFieldChange('q2_2_detail', v)}
                    rows={3}
                    placeholder="อธิบายเพิ่มเติมว่าเกี่ยวข้องกับด้านที่เลือกอย่างไร..."
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <QuestionHeader num="3" title="วางแผนและศึกษาค้นคว้า" />
              <div className="pl-2 sm:pl-10 space-y-4">
                <div>
                  <label htmlFor="a21-q31" className="block text-sm font-medium text-slate-800 mb-1">
                    1) วิธีการที่ใช้และขั้นตอนการเก็บรวบรวมข้อมูล
                  </label>
                  <LinedTextarea
                    id="a21-q31"
                    label="วิธีการและขั้นตอนการเก็บรวบรวมข้อมูล"
                    value={f('q3_1')}
                    onChange={(v) => onFieldChange('q3_1', v)}
                    rows={3}
                  />
                </div>
                <div>
                  <label htmlFor="a21-q32" className="block text-sm font-medium text-slate-800 mb-1">
                    2) ข้อมูลที่ได้จากการเก็บรวบรวมข้อมูล
                  </label>
                  <LinedTextarea
                    id="a21-q32"
                    label="ข้อมูลที่ได้จากการเก็บรวบรวมข้อมูล"
                    value={f('q3_2')}
                    onChange={(v) => onFieldChange('q3_2', v)}
                    rows={3}
                  />
                </div>
                <div className="space-y-3">
                  <p className="text-sm font-medium text-slate-800">
                    3) สร้างทางเลือกในการใช้เทคโนโลยีไปใช้แก้ไขปัญหา
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-teal-800">ทางเลือกที่ 1</p>
                      <label htmlFor="a21-alt1-tech" className="block text-xs font-medium text-slate-700">
                        เทคโนโลยีที่ใช้แก้ปัญหา คือ
                      </label>
                      <input
                        id="a21-alt1-tech"
                        type="text"
                        value={f('q3_3_alt1_tech')}
                        onChange={(e) => onFieldChange('q3_3_alt1_tech', e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                      />
                      <label htmlFor="a21-alt1-concept" className="block text-xs font-medium text-slate-700">
                        อธิบายแนวคิดการใช้เทคโนโลยีไปใช้แก้ปัญหา
                      </label>
                      <LinedTextarea
                        id="a21-alt1-concept"
                        label="แนวคิดทางเลือกที่ 1"
                        value={f('q3_3_alt1_concept')}
                        onChange={(v) => onFieldChange('q3_3_alt1_concept', v)}
                        rows={3}
                      />
                    </div>

                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 space-y-2">
                      <p className="text-xs font-semibold text-teal-800">ทางเลือกที่ 2</p>
                      <label htmlFor="a21-alt2-tech" className="block text-xs font-medium text-slate-700">
                        เทคโนโลยีที่ใช้แก้ปัญหา คือ
                      </label>
                      <input
                        id="a21-alt2-tech"
                        type="text"
                        value={f('q3_3_alt2_tech')}
                        onChange={(e) => onFieldChange('q3_3_alt2_tech', e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                      />
                      <label htmlFor="a21-alt2-concept" className="block text-xs font-medium text-slate-700">
                        อธิบายแนวคิดการใช้เทคโนโลยีไปใช้แก้ปัญหา
                      </label>
                      <LinedTextarea
                        id="a21-alt2-concept"
                        label="แนวคิดทางเลือกที่ 2"
                        value={f('q3_3_alt2_concept')}
                        onChange={(v) => onFieldChange('q3_3_alt2_concept', v)}
                        rows={3}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <QuestionHeader num="4" title="ออกแบบแนวทางการแก้ปัญหา" />
              <div className="pl-2 sm:pl-10 space-y-3">
                <div>
                  <label htmlFor="a21-q41" className="block text-sm font-medium text-slate-800 mb-1">
                    1) เทคโนโลยีที่เลือกใช้ คือ
                  </label>
                  <input
                    id="a21-q41"
                    type="text"
                    value={f('q4_1')}
                    onChange={(e) => onFieldChange('q4_1', e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="a21-q42" className="block text-sm font-medium text-slate-800 mb-1">
                    2) แนวคิดการแก้ปัญหา
                  </label>
                  <LinedTextarea
                    id="a21-q42"
                    label="แนวคิดการแก้ปัญหา"
                    value={f('q4_2')}
                    onChange={(v) => onFieldChange('q4_2', v)}
                    rows={3}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800 mb-2">3) ผลกระทบที่คาดว่าจะเกิดขึ้น</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 rounded-xl overflow-hidden">
                    <div className="border-b md:border-b-0 md:border-r border-slate-300">
                      <div className="bg-emerald-50 border-b border-slate-300 px-3 py-2 text-center text-sm font-semibold text-emerald-950">
                        ข้อดี
                      </div>
                      <div className="p-2.5 bg-white">
                        <LinedTextarea
                          id="a21-q43-pros"
                          label="ข้อดีที่คาดว่าจะเกิดขึ้น"
                          value={f('q4_3_pros')}
                          onChange={(v) => onFieldChange('q4_3_pros', v)}
                          rows={4}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="bg-orange-50 border-b border-slate-300 px-3 py-2 text-center text-sm font-semibold text-orange-950">
                        ข้อจำกัด
                      </div>
                      <div className="p-2.5 bg-white">
                        <LinedTextarea
                          id="a21-q43-cons"
                          label="ข้อจำกัดที่คาดว่าจะเกิดขึ้น"
                          value={f('q4_3_cons')}
                          onChange={(v) => onFieldChange('q4_3_cons', v)}
                          rows={4}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <QuestionHeader num="5" title="สรุปและประเมินค่าของคำตอบ" />
              <div className="pl-2 sm:pl-10 space-y-3">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="text-sm font-medium text-slate-800">
                    1) เทคโนโลยีสามารถแก้ปัญหา
                  </span>
                  <div className="flex items-center gap-3">
                    {(['ได้', 'ไม่ได้'] as const).map((choice) => (
                      <label
                        key={choice}
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border text-sm cursor-pointer ${
                          f('q5_1') === choice
                            ? 'bg-teal-700 text-white border-teal-700 font-medium'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="act-2-1-q5-1"
                          value={choice}
                          checked={f('q5_1') === choice}
                          onChange={() => onFieldChange('q5_1', choice)}
                          className="sr-only"
                        />
                        <span>{f('q5_1') === choice ? `☑ ${choice}` : `☐ ${choice}`}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label htmlFor="a21-q52" className="block text-sm font-medium text-slate-800 mb-1">
                    2) เหตุผลที่เทคโนโลยีสามารถแก้ปัญหาได้หรือแก้ปัญหาไม่ได้
                  </label>
                  <LinedTextarea
                    id="a21-q52"
                    label="เหตุผลประกอบการประเมิน"
                    value={f('q5_2')}
                    onChange={(v) => onFieldChange('q5_2', v)}
                    rows={4}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'act-2-2':
        return (
          <div className="space-y-6">
            <div>
              <QuestionHeader num="6" title="ระบุชื่อเทคโนโลยี" />
              <input
                id="a22-q6"
                type="text"
                value={f('q6')}
                onChange={(e) => onFieldChange('q6', e.target.value)}
                placeholder="ระบุชื่อเทคโนโลยีที่กลุ่มออกแบบ..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div className="space-y-3">
              <QuestionHeader num="7" title="วัสดุที่ใช้และสมบัติของวัสดุ" />
              <div className="pl-2 sm:pl-10 space-y-4">
                <div>
                  <label htmlFor="a22-q74" className="block text-sm font-medium text-slate-800 mb-1.5">
                    4) ระบุวัสดุและสมบัติของวัสดุที่ใช้ประกอบเป็นเทคโนโลยี
                  </label>
                  <LinedTextarea
                    id="a22-q74"
                    label="วัสดุและสมบัติของวัสดุ"
                    value={f('q7_4')}
                    onChange={(v) => onFieldChange('q7_4', v)}
                    rows={4}
                  />
                </div>
                <MediaTagBox
                  label="ภาพประกอบวัสดุหรือโครงสร้างชิ้นงาน (ถ้าต้องการแนบ/วาด)"
                  value={m('q7_diagram')}
                  suggestedTags={definition.suggestedImageTags}
                  allowSketch={true}
                  compact={true}
                  onChange={(val) => onMediaChange('q7_diagram', val)}
                />
                <div>
                  <label htmlFor="a22-q75" className="block text-sm font-medium text-slate-800 mb-1.5">
                    5) เหตุผลในการเลือกใช้วัสดุแต่ละชนิด
                  </label>
                  <LinedTextarea
                    id="a22-q75"
                    label="เหตุผลในการเลือกใช้วัสดุ"
                    value={f('q7_5')}
                    onChange={(v) => onFieldChange('q7_5', v)}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <QuestionHeader num="8" title="กลไกที่ใช้ของเทคโนโลยี" />
              <div className="pl-2 sm:pl-10 space-y-3">
                <div>
                  <label htmlFor="a22-q83" className="block text-sm font-medium text-slate-800 mb-1.5">
                    3) ระบุหลักการที่ใช้ในการสร้างเทคโนโลยี
                  </label>
                  <LinedTextarea
                    id="a22-q83"
                    label="หลักการที่ใช้ในการสร้างเทคโนโลยี"
                    value={f('q8_3')}
                    onChange={(v) => onFieldChange('q8_3', v)}
                    rows={3}
                  />
                </div>
                <div>
                  <label htmlFor="a22-q84" className="block text-sm font-medium text-slate-800 mb-1.5">
                    4) อธิบายการทำงานช่วยทุ่นแรงของกลไก
                  </label>
                  <LinedTextarea
                    id="a22-q84"
                    label="การทำงานช่วยทุ่นแรงของกลไก"
                    value={f('q8_4')}
                    onChange={(v) => onFieldChange('q8_4', v)}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <QuestionHeader num="9" title="ออกแบบวงจรไฟฟ้าอย่างง่าย" />
              <MediaTagBox
                label="แผนภาพวงจรไฟฟ้าอย่างง่าย"
                helperText="คลิก 'วาดภาพ / ร่างผัง' เพื่อวาดวงจรไฟฟ้า หรือแนบภาพถ่ายวงจรและปักหมุดแท็กอุปกรณ์"
                value={m('q9_circuit')}
                suggestedTags={['แหล่งจ่ายไฟ', 'สวิตช์', 'มอเตอร์/หลอดไฟ', 'สายไฟ', 'ตัวต้านทาน']}
                allowSketch={true}
                onChange={(val) => onMediaChange('q9_circuit', val)}
              />
            </div>

            <div>
              <QuestionHeader num="10" title="อุปกรณ์และเครื่องมือที่ใช้" />
              <LinedTextarea
                id="a22-q10"
                label="อุปกรณ์และเครื่องมือที่ใช้"
                value={f('q10')}
                onChange={(v) => onFieldChange('q10', v)}
                rows={3}
              />
            </div>

            <div>
              <QuestionHeader num="11" title="อุปกรณ์อิเล็กทรอนิกส์" />
              <LinedTextarea
                id="a22-q11"
                label="อุปกรณ์อิเล็กทรอนิกส์"
                value={f('q11')}
                onChange={(v) => onFieldChange('q11', v)}
                rows={3}
              />
            </div>

            <div>
              <QuestionHeader num="12" title="การทำงานของเทคโนโลยี" />
              <LinedTextarea
                id="a22-q12"
                label="การทำงานของเทคโนโลยี"
                value={f('q12')}
                onChange={(v) => onFieldChange('q12', v)}
                rows={4}
              />
            </div>

            <div className="space-y-3">
              <QuestionHeader num="13" title="การสะท้อนผลการทำงานของเทคโนโลยี" />
              <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 rounded-xl overflow-hidden">
                <div className="border-b md:border-b-0 md:border-r border-slate-300">
                  <div className="bg-emerald-50 border-b border-slate-300 px-3 py-2 text-center text-sm font-semibold text-emerald-950">
                    ข้อดี
                  </div>
                  <div className="p-2.5 bg-white">
                    <LinedTextarea
                      id="a22-q13-pros"
                      label="ข้อดีของการทำงาน"
                      value={f('q13_pros')}
                      onChange={(v) => onFieldChange('q13_pros', v)}
                      rows={5}
                    />
                  </div>
                </div>
                <div>
                  <div className="bg-orange-50 border-b border-slate-300 px-3 py-2 text-center text-sm font-semibold text-orange-950">
                    ข้อจำกัด
                  </div>
                  <div className="p-2.5 bg-white">
                    <LinedTextarea
                      id="a22-q13-cons"
                      label="ข้อจำกัดของการทำงาน"
                      value={f('q13_cons')}
                      onChange={(v) => onFieldChange('q13_cons', v)}
                      rows={5}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label htmlFor="a22-q13-imp" className="block text-sm font-medium text-slate-800 mb-1.5">
                  แนวทางการพัฒนาและวิธีการแก้ไขข้อจำกัดของเทคโนโลยี
                </label>
                <LinedTextarea
                  id="a22-q13-imp"
                  label="แนวทางการพัฒนาและแก้ไขข้อจำกัด"
                  value={f('q13_improve')}
                  onChange={(v) => onFieldChange('q13_improve', v)}
                  rows={4}
                />
              </div>
            </div>
          </div>
        );

      case 'ws-2-1': {
        const rows = [
          { key: 'doc', label: 'เอกสาร ตำรา และฐานข้อมูล' },
          { key: 'obs', label: 'การสังเกต' },
          { key: 'int', label: 'การสัมภาษณ์' },
          { key: 'sur', label: 'แบบสอบถาม' },
        ];
        return (
          <div className="overflow-x-auto border border-slate-300 rounded-xl">
            <table className="w-full border-collapse min-w-[640px]">
              <thead>
                <tr>
                  <th className="w-44 bg-emerald-50 border-b border-r border-slate-300 px-3.5 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    วิธีการสำรวจ
                  </th>
                  <th className="bg-emerald-50 border-b border-r border-slate-300 px-3.5 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    ข้อดี
                  </th>
                  <th className="bg-orange-50 border-b border-slate-300 px-3.5 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    ข้อจำกัด
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.key} className={idx < rows.length - 1 ? 'border-b border-slate-300' : ''}>
                    <td className="bg-emerald-50/40 border-r border-slate-300 px-3.5 py-3 align-top text-sm font-semibold text-slate-900">
                      {row.label}
                    </td>
                    <td className="border-r border-slate-300 p-2.5 align-top bg-white">
                      <textarea
                        rows={4}
                        aria-label={`ข้อดีของ ${row.label}`}
                        value={f(`${row.key}_pros`)}
                        onChange={(e) => onFieldChange(`${row.key}_pros`, e.target.value)}
                        placeholder="ระบุข้อดี..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </td>
                    <td className="p-2.5 align-top bg-white">
                      <textarea
                        rows={4}
                        aria-label={`ข้อจำกัดของ ${row.label}`}
                        value={f(`${row.key}_cons`)}
                        onChange={(e) => onFieldChange(`${row.key}_cons`, e.target.value)}
                        placeholder="ระบุข้อจำกัด..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'ws-2-2': {
        const rows = [
          { key: 'econ', label: 'ด้านเศรษฐกิจ' },
          { key: 'soc', label: 'ด้านสังคม' },
          { key: 'cul', label: 'ด้านวัฒนธรรม' },
          { key: 'env', label: 'ด้านสิ่งแวดล้อม' },
        ];
        return (
          <div className="overflow-x-auto border border-slate-300 rounded-xl">
            <table className="w-full border-collapse min-w-[760px]">
              <thead>
                <tr>
                  <th className="w-36 bg-emerald-50 border-b border-r border-slate-300 px-3 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    ปัญหา
                  </th>
                  <th className="bg-emerald-50 border-b border-r border-slate-300 px-3 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    ระบุปัญหาและวิเคราะห์ลักษณะของปัญหา
                  </th>
                  <th className="bg-orange-50 border-b border-r border-slate-300 px-3 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    วิธีการสำรวจปัญหา
                  </th>
                  <th className="bg-orange-50 border-b border-slate-300 px-3 py-3 text-left font-display text-sm font-semibold text-slate-900">
                    แนวทางการแก้ปัญหา
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.key} className={idx < rows.length - 1 ? 'border-b border-slate-300' : ''}>
                    <td className="bg-emerald-50/40 border-r border-slate-300 px-3 py-3 align-top text-sm font-semibold text-slate-900">
                      {row.label}
                    </td>
                    <td className="border-r border-slate-300 p-2 align-top bg-white">
                      <textarea
                        rows={4}
                        aria-label={`ระบุปัญหาและวิเคราะห์ลักษณะ ${row.label}`}
                        value={f(`${row.key}_issue`)}
                        onChange={(e) => onFieldChange(`${row.key}_issue`, e.target.value)}
                        placeholder="ระบุปัญหาและวิเคราะห์ลักษณะ..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </td>
                    <td className="border-r border-slate-300 p-2 align-top bg-white">
                      <textarea
                        rows={4}
                        aria-label={`วิธีการสำรวจปัญหา ${row.label}`}
                        value={f(`${row.key}_method`)}
                        onChange={(e) => onFieldChange(`${row.key}_method`, e.target.value)}
                        placeholder="วิธีการสำรวจ..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </td>
                    <td className="p-2 align-top bg-white">
                      <textarea
                        rows={4}
                        aria-label={`แนวทางการแก้ปัญหา ${row.label}`}
                        value={f(`${row.key}_solution`)}
                        onChange={(e) => onFieldChange(`${row.key}_solution`, e.target.value)}
                        placeholder="แนวทางการแก้ปัญหา..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }

      case 'ws-2-3':
        return (
          <div className="space-y-8">
            {([1, 2] as const).map((n) => (
              <div key={n} className="border border-slate-300 rounded-xl p-4 sm:p-5 bg-white space-y-4">
                <h3 className="font-display text-base font-semibold text-teal-900">
                  เทคโนโลยีที่สำรวจ ชุดที่ {n}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`ws23-t${n}-name`}
                      className="block text-sm font-medium text-slate-800 mb-1"
                    >
                      ชื่อของเทคโนโลยี คือ
                    </label>
                    <input
                      id={`ws23-t${n}-name`}
                      type="text"
                      value={f(`t${n}_name`)}
                      onChange={(e) => onFieldChange(`t${n}_name`, e.target.value)}
                      placeholder="เช่น พัดลมตั้งโต๊ะ / กระติกน้ำร้อน"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`ws23-t${n}-solve`}
                      className="block text-sm font-medium text-slate-800 mb-1"
                    >
                      ใช้เทคโนโลยีเพื่อแก้ปัญหา
                    </label>
                    <input
                      id={`ws23-t${n}-solve`}
                      type="text"
                      value={f(`t${n}_solve`)}
                      onChange={(e) => onFieldChange(`t${n}_solve`, e.target.value)}
                      placeholder="อธิบายปัญหาที่เทคโนโลยีนี้ช่วยแก้ไข..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <MediaTagBox
                  label={`ภาพของเทคโนโลยี (ชุดที่ ${n})`}
                  helperText="แนบรูปภาพเทคโนโลยีรอบตัว แล้วปักหมุดแท็กชี้วัสดุแต่ละส่วน"
                  value={m(`t${n}_photo`)}
                  suggestedTags={definition.suggestedImageTags}
                  allowSketch={true}
                  compact={true}
                  onChange={(val) => onMediaChange(`t${n}_photo`, val)}
                />

                <div className="border border-slate-300 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] border-b border-slate-300">
                    <div className="bg-emerald-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 border-b sm:border-b-0 sm:border-r border-slate-300">
                      ประกอบด้วยวัสดุ
                    </div>
                    <div className="p-2.5 bg-white">
                      <textarea
                        rows={3}
                        aria-label={`ประกอบด้วยวัสดุ ชุดที่ ${n}`}
                        value={f(`t${n}_materials`)}
                        onChange={(e) => onFieldChange(`t${n}_materials`, e.target.value)}
                        placeholder="ระบุวัสดุที่ใช้ประกอบเป็นเทคโนโลยี..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr]">
                    <div className="bg-emerald-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 border-b sm:border-b-0 sm:border-r border-slate-300">
                      สมบัติของวัสดุ
                    </div>
                    <div className="p-2.5 bg-white">
                      <textarea
                        rows={4}
                        aria-label={`สมบัติของวัสดุ ชุดที่ ${n}`}
                        value={f(`t${n}_properties`)}
                        onChange={(e) => onFieldChange(`t${n}_properties`, e.target.value)}
                        placeholder="อธิบายสมบัติของแต่ละวัสดุ เช่น แข็งแรง ทนความร้อน น้ำหนักเบา..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'ws-2-4':
        return (
          <div className="space-y-8">
            {([1, 2] as const).map((n) => (
              <div key={n} className="border border-slate-300 rounded-xl p-4 sm:p-5 bg-white space-y-4">
                <h3 className="font-display text-base font-semibold text-teal-900">
                  อุปกรณ์หรือเครื่องมือช่างที่สำรวจ ชุดที่ {n}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`ws24-e${n}-name`}
                      className="block text-sm font-medium text-slate-800 mb-1"
                    >
                      ชื่อของอุปกรณ์หรือเครื่องมือช่าง คือ
                    </label>
                    <input
                      id={`ws24-e${n}-name`}
                      type="text"
                      value={f(`e${n}_name`)}
                      onChange={(e) => onFieldChange(`e${n}_name`, e.target.value)}
                      placeholder="เช่น ค้อนหงอน / คีมปากจิ้งจก / ไขควง"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`ws24-e${n}-solve`}
                      className="block text-sm font-medium text-slate-800 mb-1"
                    >
                      ใช้อุปกรณ์หรือเครื่องมือช่าง เพื่อแก้ปัญหา
                    </label>
                    <input
                      id={`ws24-e${n}-solve`}
                      type="text"
                      value={f(`e${n}_solve`)}
                      onChange={(e) => onFieldChange(`e${n}_solve`, e.target.value)}
                      placeholder="ระบุงานหรือปัญหาที่นำไปใช้..."
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                  <MediaTagBox
                    label={`ภาพของอุปกรณ์หรือเครื่องมือช่าง (ชุดที่ ${n})`}
                    value={m(`e${n}_photo`)}
                    suggestedTags={definition.suggestedImageTags}
                    allowSketch={true}
                    compact={true}
                    onChange={(val) => onMediaChange(`e${n}_photo`, val)}
                  />

                  <div className="border border-slate-300 rounded-xl overflow-hidden bg-emerald-50/40">
                    <div className="bg-emerald-50 border-b border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-slate-900">
                      สภาพของอุปกรณ์หรือเครื่องมือช่าง
                    </div>
                    <div className="p-3 bg-white">
                      <textarea
                        rows={7}
                        aria-label={`สภาพของอุปกรณ์หรือเครื่องมือช่าง ชุดที่ ${n}`}
                        value={f(`e${n}_condition`)}
                        onChange={(e) => onFieldChange(`e${n}_condition`, e.target.value)}
                        placeholder="ประเมินสภาพ เช่น ด้ามจับแน่นไม่หลวม ปลายไม่บิ่น ไม่ขึ้นสนิม..."
                        className="w-full rounded-md border border-slate-200 p-2.5 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                </div>

                <div className="border border-slate-300 rounded-lg overflow-hidden">
                  <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr] border-b border-slate-300">
                    <div className="bg-emerald-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 border-b sm:border-b-0 sm:border-r border-slate-300">
                      วิธีใช้ที่ถูกต้องและปลอดภัย
                    </div>
                    <div className="p-2.5 bg-white">
                      <textarea
                        rows={3}
                        aria-label={`วิธีใช้ที่ถูกต้องและปลอดภัย ชุดที่ ${n}`}
                        value={f(`e${n}_safety`)}
                        onChange={(e) => onFieldChange(`e${n}_safety`, e.target.value)}
                        placeholder="อธิบายวิธีใช้งานให้ถูกต้องและปลอดภัย..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-[190px_1fr]">
                    <div className="bg-emerald-50/70 px-3.5 py-3 text-sm font-semibold text-slate-900 border-b sm:border-b-0 sm:border-r border-slate-300">
                      การบำรุงรักษาและการเก็บรักษา
                    </div>
                    <div className="p-2.5 bg-white">
                      <textarea
                        rows={3}
                        aria-label={`การบำรุงรักษาและการเก็บรักษา ชุดที่ ${n}`}
                        value={f(`e${n}_care`)}
                        onChange={(e) => onFieldChange(`e${n}_care`, e.target.value)}
                        placeholder="อธิบายการทำความสะอาด ทาน้ำมัน และจัดเก็บ..."
                        className="w-full rounded-md border border-slate-200 p-2 text-sm focus:border-teal-600 focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'ws-2-5':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
              <MediaTagBox
                label="ภาพของเทคโนโลยี (สามารถปักหมุดแท็กส่วนประกอบบนภาพโดรนได้)"
                helperText="คลิก 'ปักหมุดแท็กบนรูปภาพ' แล้วคลิกชี้บนภาพเพื่อระบุชิ้นส่วน หรือแนบรูปใหม่"
                value={m('tech_photo')}
                suggestedTags={definition.suggestedImageTags}
                allowSketch={false}
                compact={true}
                onChange={(val) => onMediaChange('tech_photo', val)}
              />

              <div className="border border-slate-300 rounded-xl overflow-hidden flex flex-col bg-white">
                <div className="grid grid-cols-[120px_1fr] border-b border-slate-300">
                  <label
                    htmlFor="ws25-tech-name"
                    className="bg-orange-100/80 border-r border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-900 flex items-center"
                  >
                    ชื่อของเทคโนโลยี
                  </label>
                  <div className="p-2">
                    <input
                      id="ws25-tech-name"
                      type="text"
                      value={f('tech_name')}
                      onChange={(e) => onFieldChange('tech_name', e.target.value)}
                      placeholder="เช่น อากาศยานไร้คนขับ (โดรน)"
                      className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="bg-orange-100/80 border-b border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-900">
                  หลักการทำงาน
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <textarea
                    id="ws25-principle"
                    rows={8}
                    aria-label="หลักการทำงานของเทคโนโลยี"
                    value={f('working_principle')}
                    onChange={(e) => onFieldChange('working_principle', e.target.value)}
                    placeholder="อธิบายหลักการทำงานของกลไก ไฟฟ้า และอิเล็กทรอนิกส์..."
                    className="w-full flex-1 min-h-[240px] rounded-md border border-slate-200 p-2.5 text-sm focus:border-teal-600 focus:outline-none resize-y"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 rounded-xl overflow-hidden">
              <div className="border-b md:border-b-0 md:border-r border-slate-300 flex flex-col">
                <label
                  htmlFor="ws25-electronics"
                  className="bg-slate-50 border-b border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900"
                >
                  อุปกรณ์อิเล็กทรอนิกส์
                </label>
                <div className="p-3 bg-white flex-1">
                  <textarea
                    id="ws25-electronics"
                    rows={5}
                    value={f('electronics')}
                    onChange={(e) => onFieldChange('electronics', e.target.value)}
                    placeholder="เช่น แผงวงจรควบคุม (Flight Controller), ESC, มอเตอร์, เซนเซอร์..."
                    className="w-full rounded-md border border-slate-200 p-2.5 text-sm focus:border-teal-600 focus:outline-none resize-y"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor="ws25-tools"
                  className="bg-slate-50 border-b border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-900"
                >
                  อุปกรณ์และเครื่องมือช่าง
                </label>
                <div className="p-3 bg-white flex-1">
                  <textarea
                    id="ws25-tools"
                    rows={5}
                    value={f('tools')}
                    onChange={(e) => onFieldChange('tools', e.target.value)}
                    placeholder="เช่น ไขควงหัวแฉกขนาดเล็ก, หัวแร้งบัดกรี, มัลติมิเตอร์..."
                    className="w-full rounded-md border border-slate-200 p-2.5 text-sm focus:border-teal-600 focus:outline-none resize-y"
                  />
                </div>
              </div>
            </div>

            <MediaTagBox
              label="วงจรไฟฟ้า"
              helperText="วาดผังวงจรไฟฟ้า หรือแนบภาพวงจรไฟฟ้าพร้อมปักหมุดแท็กส่วนประกอบ"
              value={m('circuit_diagram')}
              suggestedTags={['แบตเตอรี่', 'บอร์ดควบคุม', 'มอเตอร์ 4 ตัว', 'ตัวรับสัญญาณ']}
              allowSketch={true}
              onChange={(val) => onMediaChange('circuit_diagram', val)}
            />
          </div>
        );
    }
  };

  return (
    <article
      aria-label={`${definition.kind} ${definition.code}`}
      className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* Worksheet Academic Header matching the attached PDF aesthetic */}
      <div className="border-b-2 border-teal-700 bg-gradient-to-r from-teal-50/80 via-white to-white px-5 sm:px-8 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mb-2">
          <span>
            {definition.unitTitle} · ตัวชี้วัด {definition.phaseBadge}
          </span>
          <span className="tabular-nums">
            ผู้จัดทำ: {profile.firstName || '________'} {profile.lastName || '________'} ·{' '}
            {profile.classroom || 'ม.3/__'} · เลขที่ {profile.studentNumber || '__'}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <span className="inline-flex items-center gap-1.5 font-display text-lg sm:text-xl font-bold text-slate-900">
            <span>{definition.kind}</span>
            <span className="px-2.5 py-0.5 rounded bg-teal-700 text-white text-base sm:text-lg tabular-nums">
              {definition.code}
            </span>
          </span>
          <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900">
            {definition.title}
          </h1>
        </div>

        <div className="mt-3 flex items-start gap-2 text-sm text-slate-700 bg-teal-50/70 border border-teal-200/80 rounded-lg px-3.5 py-2">
          <span className="font-semibold text-teal-900 shrink-0">คำชี้แจง :</span>
          <span>{definition.instruction}</span>
        </div>
      </div>

      {/* Main Editable Body */}
      <div className="p-5 sm:p-8">
        {renderBody()}

        <ExtraMediaSection
          images={response.extraImages}
          suggestedTags={definition.suggestedImageTags}
          onChange={onExtraImagesChange}
        />
      </div>
    </article>
  );
};
