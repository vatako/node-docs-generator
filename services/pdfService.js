
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const path = require('path');

const FONT_REGULAR = path.join(__dirname, '..', 'fonts', 'regular.ttf');
const FONT_BOLD = path.join(__dirname, '..', 'fonts', 'bold.ttf');


function fmtMoney(n) {
  return Number(n).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}


function drawTableHeader(doc, layout) {
  const { x, y, widths, headerHeight } = layout;
  doc.save();
  doc.rect(x, y, widths.reduce((a, b) => a + b, 0), headerHeight).fill('#1F1F1F');
  doc.fillColor('#FFFFFF').font('Bold').fontSize(10);
  const cols = ['№', 'Наименование', 'Кол-во', 'Цена', 'Сумма'];
  let cx = x;
  cols.forEach((label, i) => {
    const align = i >= 2 ? 'right' : 'left';
    doc.text(label, cx + 4, y + 6, {
      width: widths[i] - 8,
      align,
      lineBreak: false
    });
    cx += widths[i];
  });
  doc.restore();
  return y + headerHeight;
}

async function streamOrderPdf(order, verifyUrl, res) {

  const qrBuffer = await QRCode.toBuffer(verifyUrl, { width: 140, margin: 1 });


  const doc = new PDFDocument({ size: 'A4', margin: 40, bufferPages: true });
  doc.pipe(res);

  doc.registerFont('Regular', FONT_REGULAR);
  doc.registerFont('Bold', FONT_BOLD);


  doc.font('Bold').fontSize(20).fillColor('#1F1F1F').text(`Счёт ${order.number}`, 40, 40);
  doc.font('Regular').fontSize(10).fillColor('#444444');
  doc.text(`Дата: ${order.date}`, 40, 72);
  doc.text(`Клиент: ${order.customer.name}`, 40, 88);
  doc.text(`Email: ${order.customer.email}`, 40, 104);
  doc.text(`Статус: ${order.status}`, 40, 120);

 
  const qrSize = 90;
  const qrX = doc.page.width - doc.page.margins.right - qrSize;
  const qrY = 40;
  doc.image(qrBuffer, qrX, qrY, { width: qrSize });
  doc.font('Regular').fontSize(8).fillColor('#666666').text(
    'Проверить заказ',
    qrX,
    qrY + qrSize + 4,
    { width: qrSize, align: 'center', lineBreak: false }
  );

  const tableX = 40;
  const widths = [30, 250, 55, 90, 100]; 
  const headerHeight = 24;
  let y = 170;


  y = drawTableHeader(doc, { x: tableX, y, widths, headerHeight });

  const bottomLimit = () => doc.page.height - doc.page.margins.bottom - 40;

  
  function newPageWithHeader() {
    doc.addPage();
    y = doc.page.margins.top;
    y = drawTableHeader(doc, { x: tableX, y, widths, headerHeight });
  }

  let total = 0;

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    const sum = item.qty * item.price;
    total += sum;

    
    const titleHeight = doc.font('Regular').fontSize(10)
      .heightOfString(item.title, { width: widths[1] - 8 });
    const rowHeight = Math.max(titleHeight + 10, 22);

   
    if (y + rowHeight > bottomLimit()) {
      newPageWithHeader();
    }

    if (i % 2 === 1) {
      doc.save();
      doc.rect(tableX, y, widths.reduce((a, b) => a + b, 0), rowHeight).fill('#F5F5F5');
      doc.restore();
    }

 
    doc.fillColor('#000000').font('Regular').fontSize(10);
    let cx = tableX;
    const cells = [
      { text: String(i + 1), align: 'left' },
      { text: item.title, align: 'left' },
      { text: String(item.qty), align: 'right' },
      { text: fmtMoney(item.price), align: 'right' },
      { text: fmtMoney(sum), align: 'right' }
    ];
    cells.forEach((cell, idx) => {
      doc.text(cell.text, cx + 4, y + 6, {
        width: widths[idx] - 8,
        align: cell.align,
        lineBreak: idx === 1 
      });
      cx += widths[idx];
    });

    doc.save();
    doc.strokeColor('#DDDDDD').lineWidth(0.5)
       .moveTo(tableX, y + rowHeight)
       .lineTo(tableX + widths.reduce((a, b) => a + b, 0), y + rowHeight)
       .stroke();
    doc.restore();

    y += rowHeight;
  }


  const totalBlockHeight = 40;
  if (y + totalBlockHeight > bottomLimit()) {
    newPageWithHeader();
  }
  doc.font('Bold').fontSize(12).fillColor('#1F1F1F').text(
    `Итого: ${fmtMoney(total)} ₽`,
    tableX,
    y + 10,
    { width: widths.reduce((a, b) => a + b, 0), align: 'right', lineBreak: false }
  );

  
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
   
    const oldBottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    doc.font('Regular').fontSize(9).fillColor('#666666').text(
      `Страница ${i + 1} из ${range.count}`,
      40,
      doc.page.height - 30,
      { align: 'center', width: doc.page.width - 80, lineBreak: false }
    );

    doc.page.margins.bottom = oldBottom;
  }

  doc.end();
}

module.exports = { streamOrderPdf };