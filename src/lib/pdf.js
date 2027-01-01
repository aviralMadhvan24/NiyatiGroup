import logoUrl from '../assets/niyati-logo-print.png';

// Builds an A4 report on Niyati Group letterhead. jsPDF is loaded only when someone asks for a PDF.
// Its built-in fonts have no rupee sign, so amounts are written as "Rs."
const clean = (text) => String(text).replace(/₹/g, 'Rs. ').replace(/[–—]/g, '-');

const BURGUNDY = [125, 34, 56];
const INK = [36, 38, 43];
const GREY = [95, 98, 105];
const LINE = [221, 216, 214];

const LEFT = 18;
const RIGHT = 192;
const BOTTOM = 276; // content stops here; the footer sits below

// A missing logo must not stop the PDF, so this gives null instead of failing.
const loadLogo = () => new Promise((resolve) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = logoUrl;
});

const drawLogo = (doc, logo, y, height) => {
  if (!logo) return LEFT;
  const width = (height * logo.naturalWidth) / logo.naturalHeight;
  doc.addImage(logo, 'PNG', LEFT, y, width, height, 'niyati-logo', 'FAST');
  return LEFT + width + 6;
};

// Full letterhead, first page only. Returns where the content starts.
const drawLetterhead = (doc, logo) => {
  doc.setFillColor(...BURGUNDY).rect(0, 0, 210, 3, 'F');
  const x = drawLogo(doc, logo, 9, 27);
  doc.setFont('helvetica', 'bold').setFontSize(20).setTextColor(...INK).text('Niyati Group', x, 20);
  doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...BURGUNDY);
  doc.text('Tax Consultancy  |  Loan Assistance  |  Recruitment', x, 26.5);

  doc.setFontSize(8.5).setTextColor(...GREY);
  [
    'Rajni Niwas, 616, Ganesh Nagar', 'Bareilly, Uttar Pradesh 243001',
    '+91 9997070599, +91 7060439854', 'niyatigroup1@gmail.com', 'www.niyatigroup.co.in',
  ].forEach((line, i) => doc.text(line, RIGHT, 14 + i * 4.6, { align: 'right' }));

  doc.setDrawColor(...BURGUNDY).setLineWidth(0.6).line(LEFT, 40, RIGHT, 40);
  return 51;
};

// Short header for the pages after the first.
const drawRunningHeader = (doc, logo, title) => {
  doc.setFillColor(...BURGUNDY).rect(0, 0, 210, 3, 'F');
  const x = drawLogo(doc, logo, 7, 12);
  doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...INK).text('Niyati Group', x, 14.5);
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...GREY).text(title, RIGHT, 14.5, { align: 'right' });
  doc.setDrawColor(...LINE).setLineWidth(0.3).line(LEFT, 22, RIGHT, 22);
  return 32;
};

const drawFooters = (doc) => {
  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page);
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(LEFT, 283, RIGHT, 283);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GREY);
    doc.text('Niyati Group  |  www.niyatigroup.co.in', LEFT, 288);
    doc.text(`Page ${page} of ${pages}`, RIGHT, 288, { align: 'right' });
  }
};

export const downloadReport = async ({ title, fileName, person, sections, notes }) => {
  const [{ jsPDF }, logo] = await Promise.all([import('jspdf'), loadLogo()]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const heading = clean(title);
  doc.setProperties({ title: heading, author: 'Niyati Group' });

  let y = drawLetterhead(doc, logo);
  const room = (height) => {
    if (y + height > BOTTOM) {
      doc.addPage();
      y = drawRunningHeader(doc, logo, heading);
    }
  };

  doc.setFont('helvetica', 'bold').setFontSize(15).setTextColor(...INK).text(heading, LEFT, y);
  y += 6.5;
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...GREY);
  doc.text(clean(`Prepared for ${person} on ${date}`), LEFT, y);
  y += 11;

  sections.forEach(({ heading: sectionTitle, rows }) => {
    room(18);
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...BURGUNDY).text(clean(sectionTitle), LEFT, y);
    y += 2.5;
    doc.setDrawColor(...LINE).setLineWidth(0.3).line(LEFT, y, RIGHT, y);
    y += 5.5;
    rows.forEach(([label, value, strong]) => {
      room(7);
      // Set on every row, because a page break draws a header in other styles.
      doc.setFont('helvetica', strong ? 'bold' : 'normal').setFontSize(10).setTextColor(...INK);
      doc.text(clean(label), LEFT, y);
      doc.text(clean(value), RIGHT, y, { align: 'right' });
      y += 6.5;
    });
    y += 4;
  });

  doc.setFont('helvetica', 'normal').setFontSize(9);
  const lines = doc.splitTextToSize(clean(notes), RIGHT - LEFT);
  room(lines.length * 4.5);
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...GREY).text(lines, LEFT, y);

  drawFooters(doc);
  doc.save(fileName);
};
