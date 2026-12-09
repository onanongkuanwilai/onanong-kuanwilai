import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

export async function exportPrintContainerToPdf(
  containerEl: HTMLElement,
  fileName: string
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const imgs = Array.from(containerEl.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        })
    )
  );

  const sections = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-pdf-page="true"]')
  );
  const targets = sections.length > 0 ? sections : [containerEl];

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = 210;
  const pageHeightMm = 297;
  const marginMm = 10;
  const usableWidthMm = pageWidthMm - marginMm * 2;
  const usableHeightMm = pageHeightMm - marginMm * 2;

  let isFirstPage = true;

  for (const section of targets) {
    const canvas = await html2canvas(section, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
    });

    const pxPerMm = canvas.width / usableWidthMm;
    const pageSliceHeightPx = Math.floor(usableHeightMm * pxPerMm);

    let offsetY = 0;
    while (offsetY < canvas.height) {
      const sliceHeight = Math.min(pageSliceHeightPx, canvas.height - offsetY);
      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeight;
      const ctx = sliceCanvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(
          canvas,
          0,
          offsetY,
          canvas.width,
          sliceHeight,
          0,
          0,
          canvas.width,
          sliceHeight
        );
      }

      const sliceDataUrl = sliceCanvas.toDataURL('image/jpeg', 0.92);
      const sliceHeightMm = sliceHeight / pxPerMm;

      if (!isFirstPage) {
        pdf.addPage();
      }
      isFirstPage = false;

      pdf.addImage(sliceDataUrl, 'JPEG', marginMm, marginMm, usableWidthMm, sliceHeightMm);
      offsetY += sliceHeight;
    }
  }

  pdf.save(fileName);
}
