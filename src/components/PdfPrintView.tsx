import React from 'react';
import {
  StudentProfile,
  TaggedImageItem,
  WorksheetDefinition,
  WorksheetResponse,
} from '../types/worksheet';

interface PdfPrintViewProps {
  worksheets: WorksheetDefinition[];
  responses: Record<string, WorksheetResponse>;
  profile: StudentProfile;
}

const AnswerBlock: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div className="mb-3">
    <p className="text-[13px] font-semibold text-slate-900 mb-1">{label}</p>
    <div className="rounded border border-slate-300 bg-slate-50/40 px-3 py-2 text-[13px] text-slate-900 whitespace-pre-wrap min-h-[36px] leading-relaxed">
      {value && value.trim() ? value : '— ยังไม่ได้กรอกคำตอบ —'}
    </div>
  </div>
);

const PrintMediaCard: React.FC<{
  title: string;
  item: TaggedImageItem | null | undefined;
  showEmptyPlaceholder?: boolean;
}> = ({ title, item, showEmptyPlaceholder = false }) => {
  if (!item || !item.dataUrl) {
    if (!showEmptyPlaceholder) return null;
    return (
      <div className="border border-dashed border-slate-300 rounded-lg p-4 mb-3 bg-slate-50/40 text-center text-[12px] text-slate-500">
        <p className="font-semibold text-slate-700 mb-1 text-left">{title}</p>
        <p className="py-4">— ยังไม่ได้แนบรูปภาพ / วาดผัง —</p>
      </div>
    );
  }
  return (
    <div className="border border-slate-300 rounded-lg p-3 mb-3 bg-white break-inside-avoid">
      <p className="text-[13px] font-semibold text-slate-900 mb-2">{title}</p>
      <div className="relative inline-block w-full border border-slate-200 rounded bg-white overflow-hidden">
        <img
          src={item.dataUrl}
          alt={item.caption || title}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          className="w-full max-h-[260px] object-contain mx-auto block bg-white"
        />
        {item.pins.map((pin, idx) => (
          <div
            key={pin.id}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1"
          >
            <span className="w-5 h-5 rounded-full bg-teal-700 text-white border border-white text-[11px] font-bold flex items-center justify-center tabular-nums">
              {idx + 1}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-medium whitespace-nowrap">
              {pin.label}
            </span>
          </div>
        ))}
      </div>

      {item.pins.length > 0 && (
        <p className="text-[12px] text-slate-800 mt-2">
          <span className="font-semibold">รายการหมุดแท็ก: </span>
          {item.pins.map((p, i) => `${i + 1}) ${p.label}`).join(' · ')}
        </p>
      )}
      {item.caption && (
        <p className="text-[12px] text-slate-700 mt-1">
          <span className="font-semibold">คำอธิบายภาพ: </span>
          {item.caption}
        </p>
      )}
      {item.tags.length > 0 && (
        <p className="text-[12px] text-slate-600 mt-1">
          <span className="font-semibold">แท็กกำกับ: </span>
          {item.tags.join(' · ')}
        </p>
      )}
    </div>
  );
};

export const PdfPrintView: React.FC<PdfPrintViewProps> = ({
  worksheets,
  responses,
  profile,
}) => {
  return (
    <div className="space-y-6">
      {worksheets.map((ws) => {
        const resp = responses[ws.id];
        const f = (key: string) => resp?.fields?.[key] ?? '';
        const m = (key: string) => resp?.mediaSlots?.[key] ?? null;

        return (
          <section
            key={ws.id}
            data-pdf-page="true"
            className="w-[754px] mx-auto bg-white border border-slate-300 p-7 text-slate-900"
          >
            {/* Student Header Strip */}
            <div className="border border-teal-700 rounded-lg px-4 py-2.5 mb-4 bg-teal-50/40 flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <div>
                <span className="font-semibold text-slate-700">ชื่อ-นามสกุล: </span>
                <span className="font-bold text-slate-950">
                  {profile.firstName} {profile.lastName}
                </span>
              </div>
              <div className="flex items-center gap-4 tabular-nums">
                <span>
                  <strong className="font-semibold text-slate-700">ชั้น:</strong> {profile.classroom}
                </span>
                <span>
                  <strong className="font-semibold text-slate-700">เลขที่:</strong>{' '}
                  {profile.studentNumber}
                </span>
                {profile.schoolName && (
                  <span>
                    <strong className="font-semibold text-slate-700">โรงเรียน:</strong>{' '}
                    {profile.schoolName}
                  </span>
                )}
                {profile.submittedDate && (
                  <span>
                    <strong className="font-semibold text-slate-700">วันที่:</strong>{' '}
                    {profile.submittedDate}
                  </span>
                )}
              </div>
            </div>

            {/* Worksheet Title */}
            <div className="border-b-2 border-teal-700 pb-3 mb-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-lg font-bold text-slate-950">
                  {ws.kind} {ws.code}
                </span>
                <h2 className="font-display text-lg font-bold text-slate-950">{ws.title}</h2>
              </div>
              <p className="text-[12px] text-slate-700 mt-1">
                <strong className="font-semibold">คำชี้แจง:</strong> {ws.instruction}
              </p>
            </div>

            {/* Worksheet Specific Printable Body */}
            {ws.id === 'ws-1-1' && (
              <div>
                <AnswerBlock
                  label="1. นักเรียนสืบค้นและระบุเทคโนโลยีที่นำไปใช้แก้ปัญหาด้านสิ่งแวดล้อม"
                  value={f('q1')}
                />
                <AnswerBlock label="2. 1) สาเหตุของปัญหา" value={f('q2_1')} />
                <AnswerBlock
                  label="2. 2) ปัญหาที่พบเจอหลังใช้เทคโนโลยีแก้ปัญหา"
                  value={f('q2_2')}
                />
                <p className="text-[13px] font-semibold text-slate-900 mb-1.5">
                  3. วิเคราะห์ผลกระทบข้อดีและข้อจำกัดต่อชีวิต สังคม และสิ่งแวดล้อม
                </p>
                <div className="grid grid-cols-2 border border-slate-300 rounded overflow-hidden text-[13px]">
                  <div className="border-r border-slate-300">
                    <div className="bg-emerald-50 border-b border-slate-300 px-3 py-1.5 font-semibold text-center">
                      ข้อดี
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap min-h-[70px]">{f('q3_pros') || '—'}</div>
                  </div>
                  <div>
                    <div className="bg-orange-50 border-b border-slate-300 px-3 py-1.5 font-semibold text-center">
                      ข้อจำกัด
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap min-h-[70px]">{f('q3_cons') || '—'}</div>
                  </div>
                </div>
              </div>
            )}

            {ws.id === 'ws-1-2' && (
              <div>
                <AnswerBlock label="1. เทคโนโลยีกับการเกษตร" value={f('q1')} />
                <AnswerBlock label="2. เทคโนโลยีกับการศึกษา" value={f('q2')} />
                <AnswerBlock label="3. เทคโนโลยีกับการแพทย์และสาธารณสุข" value={f('q3')} />
              </div>
            )}

            {ws.id === 'ws-1-3' && (
              <div>
                <AnswerBlock
                  label="1. นักเรียนสืบค้นและระบุเทคโนโลยีที่ตนเองสนใจนำไปใช้แก้ปัญหา"
                  value={f('q1')}
                />
                <PrintMediaCard
                  title="2. ร่างภาพเทคโนโลยี"
                  item={m('center_sketch')}
                  showEmptyPlaceholder={true}
                />
                <div className="grid grid-cols-2 gap-3">
                  <AnswerBlock label="เทคโนโลยีชีวภาพ" value={f('bio_tech')} />
                  <AnswerBlock label="นาโนเทคโนโลยี" value={f('nano_tech')} />
                  <AnswerBlock
                    label="เทคโนโลยีวัสดุศาสตร์ พลังงาน และสิ่งแวดล้อม"
                    value={f('material_energy_tech')}
                  />
                  <AnswerBlock
                    label="เทคโนโลยีสารสนเทศ การสื่อสาร และดิจิทัล"
                    value={f('ict_digital_tech')}
                  />
                </div>
              </div>
            )}

            {ws.id === 'act-2-1' && (
              <div>
                <AnswerBlock label="1. 1) ปัญหาที่พบ คือ" value={f('q1_1')} />
                <AnswerBlock label="1. 2) ใครได้รับผลกระทบจากปัญหาที่เกิดขึ้น" value={f('q1_2')} />
                <AnswerBlock label="1. 3) ความรุนแรงหรือผลกระทบที่เกิดขึ้น คือ" value={f('q1_3')} />
                <AnswerBlock label="2. 1) สาเหตุหลักของปัญหา คือ" value={f('q2_1')} />
                <AnswerBlock
                  label={`2. 2) ปัญหานี้เกี่ยวข้องกับด้านใดบ้าง (${f('q2_2_aspects') || 'ไม่ได้เลือก'})`}
                  value={f('q2_2_detail')}
                />
                <AnswerBlock label="3. 1) วิธีการที่ใช้และขั้นตอนการเก็บรวบรวมข้อมูล" value={f('q3_1')} />
                <AnswerBlock label="3. 2) ข้อมูลที่ได้จากการเก็บรวบรวมข้อมูล" value={f('q3_2')} />
                <div className="grid grid-cols-2 gap-3">
                  <AnswerBlock
                    label={`ทางเลือกที่ 1: ${f('q3_3_alt1_tech') || '—'}`}
                    value={f('q3_3_alt1_concept')}
                  />
                  <AnswerBlock
                    label={`ทางเลือกที่ 2: ${f('q3_3_alt2_tech') || '—'}`}
                    value={f('q3_3_alt2_concept')}
                  />
                </div>
                <AnswerBlock label="4. 1) เทคโนโลยีที่เลือกใช้ คือ" value={f('q4_1')} />
                <AnswerBlock label="4. 2) แนวคิดการแก้ปัญหา" value={f('q4_2')} />
                <div className="grid grid-cols-2 border border-slate-300 rounded overflow-hidden text-[13px] mb-3">
                  <div className="border-r border-slate-300">
                    <div className="bg-emerald-50 border-b border-slate-300 px-3 py-1 font-semibold text-center">
                      ผลกระทบ: ข้อดี
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap">{f('q4_3_pros') || '—'}</div>
                  </div>
                  <div>
                    <div className="bg-orange-50 border-b border-slate-300 px-3 py-1 font-semibold text-center">
                      ผลกระทบ: ข้อจำกัด
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap">{f('q4_3_cons') || '—'}</div>
                  </div>
                </div>
                <AnswerBlock
                  label={`5. สรุปและประเมินค่า: เทคโนโลยีสามารถแก้ปัญหา [ ${f('q5_1') || 'ยังไม่ได้เลือก'} ]`}
                  value={f('q5_2')}
                />
              </div>
            )}

            {ws.id === 'act-2-2' && (
              <div>
                <AnswerBlock label="6. ระบุชื่อเทคโนโลยี" value={f('q6')} />
                <AnswerBlock
                  label="7. 4) ระบุวัสดุและสมบัติของวัสดุที่ใช้ประกอบเป็นเทคโนโลยี"
                  value={f('q7_4')}
                />
                <PrintMediaCard title="ภาพประกอบวัสดุหรือโครงสร้างชิ้นงาน" item={m('q7_diagram')} />
                <AnswerBlock label="7. 5) เหตุผลในการเลือกใช้วัสดุแต่ละชนิด" value={f('q7_5')} />
                <AnswerBlock label="8. 3) ระบุหลักการที่ใช้ในการสร้างเทคโนโลยี" value={f('q8_3')} />
                <AnswerBlock label="8. 4) อธิบายการทำงานช่วยทุ่นแรงของกลไก" value={f('q8_4')} />
                <PrintMediaCard
                  title="9. ออกแบบวงจรไฟฟ้าอย่างง่าย"
                  item={m('q9_circuit')}
                  showEmptyPlaceholder={true}
                />
                <AnswerBlock label="10. อุปกรณ์และเครื่องมือที่ใช้" value={f('q10')} />
                <AnswerBlock label="11. อุปกรณ์อิเล็กทรอนิกส์" value={f('q11')} />
                <AnswerBlock label="12. การทำงานของเทคโนโลยี" value={f('q12')} />
                <div className="grid grid-cols-2 border border-slate-300 rounded overflow-hidden text-[13px] mb-3">
                  <div className="border-r border-slate-300">
                    <div className="bg-emerald-50 border-b border-slate-300 px-3 py-1 font-semibold text-center">
                      13. ข้อดี
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap">{f('q13_pros') || '—'}</div>
                  </div>
                  <div>
                    <div className="bg-orange-50 border-b border-slate-300 px-3 py-1 font-semibold text-center">
                      13. ข้อจำกัด
                    </div>
                    <div className="p-2.5 whitespace-pre-wrap">{f('q13_cons') || '—'}</div>
                  </div>
                </div>
                <AnswerBlock
                  label="แนวทางการพัฒนาและวิธีการแก้ไขข้อจำกัดของเทคโนโลยี"
                  value={f('q13_improve')}
                />
              </div>
            )}

            {ws.id === 'ws-2-1' && (
              <table className="w-full border-collapse border border-slate-300 text-[12px]">
                <thead>
                  <tr>
                    <th className="w-36 bg-emerald-50 border border-slate-300 p-2 text-left">วิธีการสำรวจ</th>
                    <th className="bg-emerald-50 border border-slate-300 p-2 text-left">ข้อดี</th>
                    <th className="bg-orange-50 border border-slate-300 p-2 text-left">ข้อจำกัด</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'doc', label: 'เอกสาร ตำรา และฐานข้อมูล' },
                    { key: 'obs', label: 'การสังเกต' },
                    { key: 'int', label: 'การสัมภาษณ์' },
                    { key: 'sur', label: 'แบบสอบถาม' },
                  ].map((r) => (
                    <tr key={r.key}>
                      <td className="bg-emerald-50/40 border border-slate-300 p-2 font-semibold align-top">
                        {r.label}
                      </td>
                      <td className="border border-slate-300 p-2 whitespace-pre-wrap align-top">
                        {f(`${r.key}_pros`) || '—'}
                      </td>
                      <td className="border border-slate-300 p-2 whitespace-pre-wrap align-top">
                        {f(`${r.key}_cons`) || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {ws.id === 'ws-2-2' && (
              <table className="w-full border-collapse border border-slate-300 text-[12px]">
                <thead>
                  <tr>
                    <th className="w-28 bg-emerald-50 border border-slate-300 p-2 text-left">ปัญหา</th>
                    <th className="bg-emerald-50 border border-slate-300 p-2 text-left">
                      ระบุปัญหาและวิเคราะห์ลักษณะ
                    </th>
                    <th className="bg-orange-50 border border-slate-300 p-2 text-left">
                      วิธีการสำรวจปัญหา
                    </th>
                    <th className="bg-orange-50 border border-slate-300 p-2 text-left">
                      แนวทางการแก้ปัญหา
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { key: 'econ', label: 'ด้านเศรษฐกิจ' },
                    { key: 'soc', label: 'ด้านสังคม' },
                    { key: 'cul', label: 'ด้านวัฒนธรรม' },
                    { key: 'env', label: 'ด้านสิ่งแวดล้อม' },
                  ].map((r) => (
                    <tr key={r.key}>
                      <td className="bg-emerald-50/40 border border-slate-300 p-2 font-semibold align-top">
                        {r.label}
                      </td>
                      <td className="border border-slate-300 p-2 whitespace-pre-wrap align-top">
                        {f(`${r.key}_issue`) || '—'}
                      </td>
                      <td className="border border-slate-300 p-2 whitespace-pre-wrap align-top">
                        {f(`${r.key}_method`) || '—'}
                      </td>
                      <td className="border border-slate-300 p-2 whitespace-pre-wrap align-top">
                        {f(`${r.key}_solution`) || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {ws.id === 'ws-2-3' && (
              <div className="space-y-4">
                {([1, 2] as const).map((n) => (
                  <div key={n} className="border border-slate-300 rounded p-3">
                    <p className="text-[13px] font-bold text-teal-900 mb-2">ชุดที่ {n}</p>
                    <AnswerBlock label="ชื่อของเทคโนโลยี คือ" value={f(`t${n}_name`)} />
                    <AnswerBlock label="ใช้เทคโนโลยีเพื่อแก้ปัญหา" value={f(`t${n}_solve`)} />
                    <PrintMediaCard
                      title={`ภาพของเทคโนโลยี (ชุดที่ ${n})`}
                      item={m(`t${n}_photo`)}
                      showEmptyPlaceholder={true}
                    />
                    <AnswerBlock label="ประกอบด้วยวัสดุ" value={f(`t${n}_materials`)} />
                    <AnswerBlock label="สมบัติของวัสดุ" value={f(`t${n}_properties`)} />
                  </div>
                ))}
              </div>
            )}

            {ws.id === 'ws-2-4' && (
              <div className="space-y-4">
                {([1, 2] as const).map((n) => (
                  <div key={n} className="border border-slate-300 rounded p-3">
                    <p className="text-[13px] font-bold text-teal-900 mb-2">อุปกรณ์ชุดที่ {n}</p>
                    <AnswerBlock label="ชื่อของอุปกรณ์หรือเครื่องมือช่าง คือ" value={f(`e${n}_name`)} />
                    <AnswerBlock
                      label="ใช้อุปกรณ์หรือเครื่องมือช่าง เพื่อแก้ปัญหา"
                      value={f(`e${n}_solve`)}
                    />
                    <PrintMediaCard
                      title={`ภาพของอุปกรณ์หรือเครื่องมือช่าง (ชุดที่ ${n})`}
                      item={m(`e${n}_photo`)}
                      showEmptyPlaceholder={true}
                    />
                    <AnswerBlock
                      label="สภาพของอุปกรณ์หรือเครื่องมือช่าง"
                      value={f(`e${n}_condition`)}
                    />
                    <AnswerBlock label="วิธีใช้ที่ถูกต้องและปลอดภัย" value={f(`e${n}_safety`)} />
                    <AnswerBlock label="การบำรุงรักษาและการเก็บรักษา" value={f(`e${n}_care`)} />
                  </div>
                ))}
              </div>
            )}

            {ws.id === 'ws-2-5' && (
              <div>
                <PrintMediaCard title="ภาพของเทคโนโลยี" item={m('tech_photo')} />
                <AnswerBlock label="ชื่อของเทคโนโลยี" value={f('tech_name')} />
                <AnswerBlock label="หลักการทำงาน" value={f('working_principle')} />
                <div className="grid grid-cols-2 gap-3">
                  <AnswerBlock label="อุปกรณ์อิเล็กทรอนิกส์" value={f('electronics')} />
                  <AnswerBlock label="อุปกรณ์และเครื่องมือช่าง" value={f('tools')} />
                </div>
                <PrintMediaCard
                  title="วงจรไฟฟ้า"
                  item={m('circuit_diagram')}
                  showEmptyPlaceholder={true}
                />
              </div>
            )}

            {/* Extra attached photos */}
            {resp?.extraImages && resp.extraImages.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200">
                <p className="text-[13px] font-bold text-slate-900 mb-2">
                  รูปภาพประกอบและแท็กเพิ่มเติม
                </p>
                {resp.extraImages.map((img, i) => (
                  <PrintMediaCard key={img.id} title={`รูปภาพประกอบที่ ${i + 1}`} item={img} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
