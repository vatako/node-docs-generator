
const longTitles = [
  'Ноутбук профессиональный для инженерных расчётов и трёхмерного моделирования с дискретной видеокартой',
  'Монитор широкоформатный с поддержкой цветового охвата Adobe RGB и встроенной калибровкой по аппаратному профилю',
  'Клавиатура механическая программируемая с подсветкой и сменными переключателями для длительной работы с текстом',
  'Мышь беспроводная эргономичная с регулировкой чувствительности и автономностью работы до нескольких месяцев',
  'Док-станция универсальная с поддержкой нескольких внешних мониторов и портом Ethernet для стабильного проводного подключения'
];

const bigOrderItems = [];
for (let i = 1; i <= 28; i++) {

  const title = i % 5 === 0
    ? longTitles[(i / 5 - 1) % longTitles.length]
    : `Товар №${i} (стандартная комплектация)`;

  bigOrderItems.push({
    title,
    qty: 1 + (i % 7),
    price: 1500 + i * 250
  });
}

const orders = [
  {
    id: 1,
    number: 'INV-2026-001',
    date: '2026-12-01',
    customer: { name: 'Иванов Иван Иванович', email: 'ivanov@example.com' },
    status: 'paid',
    items: [
      { title: 'Ноутбук офисный', qty: 2, price: 75000 },
      { title: 'Мышь проводная', qty: 3, price: 1200 },
      { title: 'Коврик для мыши', qty: 2, price: 800 }
    ]
  },
  {
    id: 2,
    number: 'INV-2026-002',
    date: '2026-12-05',
    customer: { name: 'Петрова Анна Сергеевна', email: 'petrova@example.com' },
    status: 'new',
    items: [
      { title: 'Монитор 27"', qty: 1, price: 32000 },
      { title: 'Кронштейн для монитора', qty: 1, price: 4500 },
      { title: 'Кабель HDMI 2 м', qty: 2, price: 900 }
    ]
  },
  {
    id: 3,
    number: 'INV-2026-003',
    date: '2026-12-08',
    customer: { name: 'Сидоров Олег Викторович', email: 'sidorov@example.com' },
    status: 'cancelled',
    items: [
      { title: 'Стол письменный', qty: 1, price: 18000 },
      { title: 'Кресло офисное', qty: 1, price: 25000 }
    ]
  },
  {
    id: 4,
    number: 'INV-2026-004',
    date: '2026-12-10',
    customer: { name: 'Кузнецова Мария Андреевна', email: 'kuznetsova@example.com' },
    status: 'paid',
    
    items: bigOrderItems
  }
];

module.exports = { orders };