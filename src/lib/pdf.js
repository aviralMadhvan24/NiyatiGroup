// Builds a one-page A4 summary. jsPDF is loaded only when someone asks for a PDF.
// Its built-in fonts have no rupee sign, so amounts are written as "Rs."
const clean = (text) => String(text).replace(/₹/g, 'Rs. ').replace(/[–—]/g, '-');

export const downloadReport = async ({ title, fileName, person, sections, notes }) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const left = 18;
  const right = 192;
  let y = 20;

  const room = (height) => {
    if (y + height > 280) {
      doc.addPage();
      y = 20;
    }
  };

  doc.setFont('helvetica', 'bold').setFontSize(18).text('Niyati Group', left, y);
  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(90);
  doc.text('Rajni Niwas, 616, Ganesh Nagar, Bareilly, Uttar Pradesh 243001', left, y + 6);
  doc.text('+91 9997070599, +91 7060439854  |  niyatigroup1@gmail.com', left, y + 11);
  y += 16;
  doc.setDrawColor(180).line(left, y, right, y);
  y += 10;

  doc.setTextColor(0).setFont('helvetica', 'bold').setFontSize(14).text(clean(title), left, y);
  y += 7;
  doc.setFont('helvetica', 'normal').setFontSize(10);
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  doc.text(clean(`Prepared for ${person} on ${date}`), left, y);
  y += 10;

  sections.forEach(({ heading, rows }) => {
    room(16);
    doc.setFont('helvetica', 'bold').setFontSize(11).text(clean(heading), left, y);
    y += 2.5;
    doc.setDrawColor(210).line(left, y, right, y);
    y += 5.5;
    doc.setFontSize(10);
    rows.forEach(([label, value, strong]) => {
      room(7);
      doc.setFont('helvetica', strong ? 'bold' : 'normal');
      doc.text(clean(label), left, y);
      doc.text(clean(value), right, y, { align: 'right' });
      y += 6.5;
    });
    y += 4;
  });

  doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(90);
  const lines = doc.splitTextToSize(clean(notes), right - left);
  room(lines.length * 4.5);
  doc.text(lines, left, y);
  doc.save(fileName);
};
