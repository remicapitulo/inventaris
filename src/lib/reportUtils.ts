import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from '@/components/ui/use-toast';
import { isSafeImageUrl } from '@/lib/utils';

export interface SchoolSettings {
  id?: string | number;
  nama_sekolah?: string;
  alamat_sekolah?: string;
  logo_url?: string;
}

const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
};

export const generatePdf = async (
  title: string,
  headers: string[],
  dataRows: (string | number)[][],
  settings?: SchoolSettings | null
) => {
  try {
    const doc = new jsPDF({
      orientation: 'landscape',
    });

    const addHeader = async (isFirstPage: boolean) => {
      if (settings?.logo_url && isSafeImageUrl(settings.logo_url) && isFirstPage) {
        try {
          const img = await loadImage(settings.logo_url);
          doc.addImage(img, 'PNG', 14, 10, 20, 20);
        } catch (e) {
          console.error('Gagal memuat logo untuk PDF:', e);
          toast({
            title: 'Gagal Memuat Logo',
            description: 'Logo sekolah tidak dapat dimuat di laporan PDF.',
            variant: 'destructive',
          });
        }
      }

      doc.setFontSize(16);
      doc.setFont(undefined as unknown as string, 'bold');
      doc.text(settings?.nama_sekolah || 'Nama Sekolah Anda', 40, 18);
      doc.setFontSize(10);
      doc.setFont(undefined as unknown as string, 'normal');
      doc.text(settings?.alamat_sekolah || 'Alamat Sekolah Anda', 40, 24);
      doc.setLineWidth(0.5);
      doc.line(14, 32, doc.internal.pageSize.getWidth() - 14, 32);
    };

    await addHeader(true);

    doc.setFontSize(14);
    doc.setFont(undefined as unknown as string, 'bold');
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 42, { align: 'center' });

    autoTable(doc, {
      head: [headers],
      body: dataRows,
      startY: 50,
      theme: 'grid',
      headStyles: { fillColor: [22, 160, 133] },
      styles: { fontSize: 8 },
      didDrawPage: (data) => {
        if (data.pageNumber > 1) {
          void addHeader(false);
        }
      },
    });

    doc.save(`${title.replace(/ /g, '_')}.pdf`);
  } catch (error) {
    toast({
      title: 'Gagal Membuat PDF',
      description: 'Terjadi kesalahan saat membuat file PDF.',
      variant: 'destructive',
    });
    console.error('PDF Generation Error:', error);
  }
};

export const printReport = (settings?: SchoolSettings | null) => {
  const header = document.createElement('div');
  header.className = 'printable-header p-5 border-b mb-5 text-center';

  const container = document.createElement('div');

  if (settings?.logo_url && isSafeImageUrl(settings.logo_url)) {
    const img = document.createElement('img');
    img.src = settings.logo_url;
    img.style.height = '64px';
    img.style.width = '64px';
    img.style.objectFit = 'contain';
    img.style.margin = '0 auto 1rem';
    img.style.display = 'block';
    container.appendChild(img);
  }

  const schoolName = document.createElement('h2');
  schoolName.textContent = settings?.nama_sekolah || 'Nama Sekolah Anda';
  schoolName.className = 'text-xl font-bold';

  const schoolAddress = document.createElement('p');
  schoolAddress.textContent = settings?.alamat_sekolah || 'Alamat Sekolah Anda';
  schoolAddress.className = 'text-sm';

  container.appendChild(schoolName);
  container.appendChild(schoolAddress);
  header.appendChild(container);

  document.body.prepend(header);
  window.print();
  document.body.removeChild(header);
};
