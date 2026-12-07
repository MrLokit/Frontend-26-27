import { useCallback } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type { Presentation } from '../index.js';

export function usePdfExport() {
    const exportToPdf = useCallback(async (presentation: Presentation) => {
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'px',
            format: [800, 450]
        });

        for (let i = 0; i < presentation.slides.length; i++) {
            if (i > 0) pdf.addPage();

            const element = document.getElementById(`pdf-slide-${i}`);
            if (!element) continue;

            const canvas = await html2canvas(element, { scale: 2 });
            const imgData = canvas.toDataURL('image/jpeg', 1.0);

            pdf.addImage(imgData, 'JPEG', 0, 0, 800, 450);
        }

        const safeName = presentation.name.trim() || 'presentation';
        pdf.save(`${safeName}.pdf`);
    }, []);

    return { exportToPdf };
}