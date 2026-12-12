
const ExcelJS = require('exceljs');


function autoFitColumns(sheet) {
  sheet.columns.forEach((col) => {
    let maxLen = 10;
    col.eachCell({ includeEmpty: true }, (cell) => {
      const v = cell.value;
      let text = '';
      if (v == null) text = '';
      else if (typeof v === 'object' && v.formula) text = '=formula';
      else if (typeof v === 'object' && v.result != null) text = String(v.result);
      else text = String(v);
      if (text.length > maxLen) maxLen = text.length;
    });
    col.width = Math.min(50, maxLen + 2);
  });
}


function styleHeader(row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F1F' } };
  row.alignment = { vertical: 'middle', horizontal: 'center' };
  row.height = 22;
}


function applyBorders(sheet, fromRow, toRow, fromCol, toCol) {
  for (let r = fromRow; r <= toRow; r++) {
    for (let c = fromCol; c <= toCol; c++) {
      const cell = sheet.getCell(r, c);
      cell.border = {
        top:    { style: 'thin', color: { argb: 'FFCCCCCC' } },
        left:   { style: 'thin', color: { argb: 'FFCCCCCC' } },
        bottom: { style: 'thin', color: { argb: 'FFCCCCCC' } },
        right:  { style: 'thin', color: { argb: 'FFCCCCCC' } }
      };
    }
  }
}

async function streamOrdersExcel(orders, res) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'RPM Docs Service';
  workbook.created = new Date();

  const summary = workbook.addWorksheet('Сводка по заказам', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  summary.columns = [
    { header: 'Номер',       key: 'number',  width: 16 },
    { header: 'Дата',        key: 'date',    width: 12 },
    { header: 'Клиент',      key: 'customer',width: 28 },
    { header: 'Статус',      key: 'status',  width: 12 },
    { header: 'Позиций',     key: 'itemsCount', width: 10 },
    { header: 'Итоговая сумма', key: 'total', width: 18 }
  ];
  styleHeader(summary.getRow(1));

  orders.forEach((o) => {
    const total = o.items.reduce((acc, it) => acc + it.qty * it.price, 0);
    summary.addRow({
      number: o.number,
      date: o.date,
      customer: o.customer.name,
      status: o.status,
      itemsCount: o.items.length,
      total
    });
  });

 
  const firstDataRow = 2;
  const lastDataRow = 1 + orders.length;
  const totalRowIndex = lastDataRow + 1;

  const totalRow = summary.getRow(totalRowIndex);
  totalRow.getCell(1).value = 'Итого';
  totalRow.getCell(5).value = { formula: `COUNTA(A${firstDataRow}:A${lastDataRow})` };
  totalRow.getCell(6).value = { formula: `SUM(F${firstDataRow}:F${lastDataRow})` };
  totalRow.font = { bold: true };

  summary.getColumn('total').numFmt = '#,##0.00 "₽"';
  summary.autoFilter = { from: 'A1', to: 'F1' };

  applyBorders(summary, 1, totalRowIndex, 1, 6);
  autoFitColumns(summary);


  const details = workbook.addWorksheet('Детализация позиций', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  details.columns = [
    { header: '№ заказа', key: 'number', width: 16 },
    { header: 'Позиция',  key: 'title',  width: 40 },
    { header: 'Кол-во',   key: 'qty',    width: 10 },
    { header: 'Цена',     key: 'price',  width: 14 },
    { header: 'Сумма',    key: 'total',  width: 16 }
  ];
  styleHeader(details.getRow(1));

  let rowIndex = 2;
  orders.forEach((o) => {
    o.items.forEach((it) => {
      details.addRow({
        number: o.number,
        title: it.title,
        qty: it.qty,
        price: it.price,
        total: { formula: `C${rowIndex}*D${rowIndex}` } 
      });
      rowIndex++;
    });
  });

  const firstDetailRow = 2;
  const lastDetailRow = rowIndex - 1;
  const detailTotalRow = rowIndex;

  const detailTotal = details.getRow(detailTotalRow);
  detailTotal.getCell(1).value = 'Итого';
  detailTotal.getCell(5).value = { formula: `SUM(E${firstDetailRow}:E${lastDetailRow})` };
  detailTotal.font = { bold: true };

  details.getColumn('price').numFmt = '#,##0.00 "₽"';
  details.getColumn('total').numFmt = '#,##0.00 "₽"';
  details.autoFilter = { from: 'A1', to: 'E1' };

  applyBorders(details, 1, detailTotalRow, 1, 5);
  autoFitColumns(details);

 
  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { streamOrdersExcel, autoFitColumns };