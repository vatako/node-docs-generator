
const express = require('express');
const path = require('path');

const { orders } = require('./data/orders');
const { streamOrderPdf } = require('./services/pdfService');
const { streamOrdersExcel } = require('./services/excelService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/orders', (req, res) => {
  const { status } = req.query;
  let list = orders;
  if (status) {
    list = orders.filter((o) => o.status === status);
  }
  res.json(list);
});

app.get('/api/orders/:id', (req, res) => {
  const id = Number(req.params.id);
  const order = orders.find((o) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: 'Заказ не найден' });
  }
  res.json(order);
});

app.get('/api/orders/:id/pdf', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const order = orders.find((o) => o.id === id);
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    const download = req.query.download === '1';
    const filename = `order-${order.number}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${download ? 'attachment' : 'inline'}; filename="${filename}"`
    );

    const verifyUrl = `${req.protocol}://${req.get('host')}/api/orders/${order.id}`;

    await streamOrderPdf(order, verifyUrl, res);
  } catch (err) {
    next(err);
  }
});


app.get('/api/orders/export/xlsx', async (req, res, next) => {
  try {
    const { status } = req.query;
    let list = orders;
    if (status) {
      list = orders.filter((o) => o.status === status);
    }
    if (list.length === 0) {
      return res.status(404).json({ error: 'Нет заказов по заданному фильтру' });
    }

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="orders-report.xlsx"'
    );

    await streamOrdersExcel(list, res);
  } catch (err) {
    next(err);
  }
});

// ---- Обработчик ошибок ----
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return res.end();
  }
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});