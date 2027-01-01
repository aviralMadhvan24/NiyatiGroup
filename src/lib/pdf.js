import logoUrl from '../assets/niyati-logo-print.png';
import { EMAIL, OFFICES, PHONES, TAGLINE } from '../config/site';

// Builds an A4 report on Niyati Group letterhead. jsPDF is loaded only when someone asks for a PDF.
// Its built-in fonts have no rupee sign, so amounts are written as "Rs."
const clean = (text) => String(text).replace(/₹/g, 'Rs. ').replace(/[–—]/g, '-');

const NAVY = [10, 47, 92];
const GOLD = [222, 161, 27];
const INK = [20, 32, 48];
const GREY = [95, 98, 105];
const LINE = [212, 220, 230];
const PALE = [242, 246, 251];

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
  doc.setFillColor(...NAVY).rect(0, 0, 210, 3, 'F');
  const x = drawLogo(doc, logo, 9, 27);
  doc.setFont('helvetica', 'bold').setFontSize(20).setTextColor(...INK).text('Niyati Group', x, 20);
  doc.setFont('helvetica', 'normal').setFontSize(9.5).setTextColor(...NAVY);
  doc.text(TAGLINE, x, 26.5);

  doc.setFontSize(8.5).setTextColor(...GREY);
  [
    ...OFFICES.flatMap(({ lines }) => lines), PHONES.map(({ label }) => label).join(', '), `${EMAIL}  |  www.niyatigroup.co.in`,
  ].forEach((line, i) => doc.text(line, RIGHT, 12 + i * 4.6, { align: 'right' }));

  doc.setDrawColor(...GOLD).setLineWidth(0.6).line(LEFT, 40, RIGHT, 40);
  return 51;
};

// Short header for the pages after the first.
const drawRunningHeader = (doc, logo, title) => {
  doc.setFillColor(...NAVY).rect(0, 0, 210, 3, 'F');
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

// Who the report is for. Returns where the next block starts.
const drawCustomer = (doc, { name, phone, email, reference, when }, y) => {
  const columns = [LEFT + 5, 78, 132];
  const cells = [
    [['Customer name', name], ['Mobile number', phone], ['Email', email || 'Not given']],
    [['Reference no.', reference], ['Date and time', when]],
  ];
  doc.setFont('helvetica', 'bold').setFontSize(9.5);
  const rows = cells.map((row) => row.map(([label, value]) => [label, doc.splitTextToSize(clean(value), 50).slice(0, 2)]));
  const heights = rows.map((row) => 8.5 + 4.3 * Math.max(...row.map(([, lines]) => lines.length)));
  const height = heights[0] + heights[1] + 1;
  doc.setFillColor(...PALE).setDrawColor(...LINE).setLineWidth(0.3).roundedRect(LEFT, y, RIGHT - LEFT, height, 2, 2, 'FD');
  rows.forEach((row, r) => row.forEach(([label, lines], c) => {
    const rowY = y + 6 + (r ? heights[0] : 0);
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GREY).text(label, columns[c], rowY);
    doc.setFont('helvetica', 'bold').setFontSize(9.5).setTextColor(...INK).text(lines, columns[c], rowY + 4.6);
  }));
  return y + height + 9;
};

// Sign-off block, with blanks for the office copy.
const drawPreparedBy = (doc, y) => {
  doc.setDrawColor(...LINE).setLineWidth(0.3).line(LEFT, y, RIGHT, y);
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GREY).text('Prepared by', LEFT, y + 6);
  doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...INK).text('Niyati Group', LEFT, y + 11);
  doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...GREY).text('Made with the calculator on our website', LEFT, y + 15.5);
  doc.setDrawColor(...GREY);
  [['Staff name', 92, 138], ['Signature and date', 146, RIGHT]].forEach(([label, from, to]) => {
    doc.line(from, y + 14, to, y + 14);
    doc.text(label, from, y + 18.5);
  });
};

export const downloadReport = async ({ title, fileName, customer, sections, notes }) => {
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
  y = drawCustomer(doc, customer, y + 5);

  sections.forEach(({ heading: sectionTitle, rows }) => {
    room(18);
    doc.setFont('helvetica', 'bold').setFontSize(11).setTextColor(...NAVY).text(clean(sectionTitle), LEFT, y);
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
  room(lines.length * 4.5 + 24); // keeps the sign-off on the same page as the notes
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...GREY).text(lines, LEFT, y);
  y += lines.length * 4.5 + 4;

  drawPreparedBy(doc, y);

  drawFooters(doc);
  doc.save(fileName);
};
