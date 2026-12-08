import { OrderItem } from '../src/models';
import { api, countOrders, createProduct, resetDatabase, stockOf } from './helpers';

beforeEach(async () => {
  await resetDatabase();
});

it('preserva pedido e estoque até a confirmação do preço atualizado', async () => {
  const product = await createProduct({ priceCents: 175, stock: 3 });
  const items = [{ productId: product.id, quantity: 2 }];

  const conflict = await api().post('/api/orders').send({ items, expectedTotalCents: 300 });
  expect(conflict.status).toBe(409);
  expect(conflict.body.error).toMatchObject({
    code: 'PRICE_CHANGED',
    details: { products: [{ id: product.id, priceCents: 175, stock: 3 }] },
  });
  expect(await countOrders()).toEqual({ orders: 0, items: 0 });
  expect(await stockOf(product.id)).toBe(3);

  const confirmed = await api().post('/api/orders').send({ items, expectedTotalCents: 350 });
  expect(confirmed.status).toBe(201);
  expect(confirmed.body.totalCents).toBe(350);
  expect(await stockOf(product.id)).toBe(1);
});

describe('POST /api/orders - compra com sucesso', () => {
  it('registra a compra, os itens e diminui o estoque', async () => {
    const cafe = await createProduct({ name: 'Café', priceCents: 1890, stock: 10 });
    const leite = await createProduct({ name: 'Leite', priceCents: 589, stock: 5 });

    const response = await api()
      .post('/api/orders')
      .send({
        items: [
          { productId: cafe.id, quantity: 2 },
          { productId: leite.id, quantity: 5 },
        ],
      });

    expect(response.status).toBe(201);
    // 2 x 18,90 + 5 x 5,89 = 37,80 + 29,45 = 67,25
    expect(response.body.totalCents).toBe(6725);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toMatchObject({
      productId: cafe.id,
      productName: 'Café',
      quantity: 2,
      unitPriceCents: 1890,
      subtotalCents: 3780,
    });

    expect(await stockOf(cafe.id)).toBe(8);
    expect(await stockOf(leite.id)).toBe(0); // pode zerar, mas nunca ficar negativo
    expect(await countOrders()).toEqual({ orders: 1, items: 2 });
  });

  it('usa o preço do banco e ignora qualquer preço enviado pelo frontend', async () => {
    const produto = await createProduct({ priceCents: 5000, stock: 3 });

    const response = await api()
      .post('/api/orders')
      .send({ items: [{ productId: produto.id, quantity: 1, priceCents: 1 }], totalCents: 1 });

    expect(response.status).toBe(201);
    expect(response.body.totalCents).toBe(5000);
    expect(response.body.items[0].unitPriceCents).toBe(5000);
  });

  it('guarda o preço do momento da compra, mesmo que o produto mude depois', async () => {
    const produto = await createProduct({ priceCents: 1000, stock: 5 });
    await api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 1 }] });

    await api().put(`/api/products/${produto.id}`).send({ priceCents: 9999 });

    const history = await api().get('/api/orders');
    expect(history.body[0].items[0].unitPriceCents).toBe(1000);
  });

  it('junta itens repetidos do mesmo produto', async () => {
    const produto = await createProduct({ stock: 5 });

    const response = await api()
      .post('/api/orders')
      .send({
        items: [
          { productId: produto.id, quantity: 2 },
          { productId: produto.id, quantity: 3 },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].quantity).toBe(5);
    expect(await stockOf(produto.id)).toBe(0);
  });
});

describe('POST /api/orders - precisão dos valores', () => {
  it('0,10 + 0,20 = 0,30 exatos', async () => {
    const bala = await createProduct({ name: 'Bala', priceCents: 10 });
    const chiclete = await createProduct({ name: 'Chiclete', priceCents: 20 });

    const response = await api()
      .post('/api/orders')
      .send({
        items: [
          { productId: bala.id, quantity: 1 },
          { productId: chiclete.id, quantity: 1 },
        ],
      });

    expect(response.status).toBe(201);
    expect(response.body.totalCents).toBe(30);
  });

  it('3 x R$ 0,10 = R$ 0,30 (e não 0,30000000000000004)', async () => {
    const bala = await createProduct({ priceCents: 10 });
    const response = await api()
      .post('/api/orders')
      .send({ items: [{ productId: bala.id, quantity: 3 }] });

    expect(response.body.totalCents).toBe(30);
  });
});

describe('POST /api/orders - estoque insuficiente (tudo ou nada)', () => {
  it('recusa a compra com 409, diz qual produto faltou e não altera nada no banco', async () => {
    const comEstoque = await createProduct({ name: 'Arroz', stock: 10 });
    const semEstoqueSuficiente = await createProduct({ name: 'Queijo', stock: 2 });

    const response = await api()
      .post('/api/orders')
      .send({
        items: [
          { productId: comEstoque.id, quantity: 4 },
          { productId: semEstoqueSuficiente.id, quantity: 3 },
        ],
      });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe('INSUFFICIENT_STOCK');
    expect(response.body.error.message).toContain('Queijo');
    expect(response.body.error.details.products).toEqual([
      { productId: semEstoqueSuficiente.id, name: 'Queijo', requested: 3, available: 2 },
    ]);

    // Nada mudou: nem o estoque do produto que TINHA estoque
    expect(await stockOf(comEstoque.id)).toBe(10);
    expect(await stockOf(semEstoqueSuficiente.id)).toBe(2);
    expect(await countOrders()).toEqual({ orders: 0, items: 0 });
  });

  it('recusa produto esgotado', async () => {
    const esgotado = await createProduct({ name: 'Suco', stock: 0 });

    const response = await api()
      .post('/api/orders')
      .send({ items: [{ productId: esgotado.id, quantity: 1 }] });

    expect(response.status).toBe(409);
    expect(response.body.error.message).toContain('Suco');
    expect(await stockOf(esgotado.id)).toBe(0);
  });
});

describe('POST /api/orders - dados inválidos', () => {
  const invalidBodies: Array<[string, unknown]> = [
    ['carrinho vazio', { items: [] }],
    ['sem a lista de itens', {}],
    ['quantidade zero', { items: [{ productId: 1, quantity: 0 }] }],
    ['quantidade negativa', { items: [{ productId: 1, quantity: -2 }] }],
    ['quantidade decimal', { items: [{ productId: 1, quantity: 1.5 }] }],
    ['quantidade como texto', { items: [{ productId: 1, quantity: '2' }] }],
    ['productId inválido', { items: [{ productId: 'abc', quantity: 1 }] }],
    ['items não é uma lista', { items: 'café' }],
  ];

  it.each(invalidBodies)('recusa com 400: %s', async (_description, body) => {
    const produto = await createProduct({ stock: 5 });

    const response = await api().post('/api/orders').send(body as object);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(typeof response.body.error.message).toBe('string');
    expect(await stockOf(produto.id)).toBe(5);
    expect(await countOrders()).toEqual({ orders: 0, items: 0 });
  });

  it('mensagem clara para carrinho vazio', async () => {
    const response = await api().post('/api/orders').send({ items: [] });
    expect(response.body.error.message).toBe('O carrinho está vazio. Adicione pelo menos um produto.');
  });

  it('recusa JSON mal formatado com 400', async () => {
    const response = await api()
      .post('/api/orders')
      .set('Content-Type', 'application/json')
      .send('{"items": [');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
  });

  it('recusa produto inexistente com 404 sem alterar nada', async () => {
    const produto = await createProduct({ stock: 5 });

    const response = await api()
      .post('/api/orders')
      .send({
        items: [
          { productId: produto.id, quantity: 1 },
          { productId: 9999, quantity: 1 },
        ],
      });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('PRODUCT_NOT_FOUND');
    expect(await stockOf(produto.id)).toBe(5);
    expect(await countOrders()).toEqual({ orders: 0, items: 0 });
  });
});

describe('POST /api/orders - compras simultâneas', () => {
  it('10 compras ao mesmo tempo de um produto com 5 unidades: só 5 passam e o estoque fica 0', async () => {
    const produto = await createProduct({ stock: 5 });

    const responses = await Promise.all(
      Array.from({ length: 10 }, () =>
        api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 1 }] }),
      ),
    );

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(5);
    expect(statuses.filter((status) => status === 409)).toHaveLength(5);
    expect(await stockOf(produto.id)).toBe(0);
    expect((await countOrders()).orders).toBe(5);
  });

  it('duas compras de 3 unidades com estoque 5: só uma é aceita', async () => {
    const produto = await createProduct({ stock: 5 });

    const [first, second] = await Promise.all([
      api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 3 }] }),
      api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 3 }] }),
    ]);

    expect([first.status, second.status].sort()).toEqual([201, 409]);
    expect(await stockOf(produto.id)).toBe(2);
  });

  it('compras cruzadas de vários produtos não travam (sem deadlock)', async () => {
    const a = await createProduct({ stock: 50 });
    const b = await createProduct({ stock: 50 });

    const responses = await Promise.all(
      Array.from({ length: 10 }, (_, index) =>
        api()
          .post('/api/orders')
          .send({
            // metade envia A depois B, a outra metade B depois A
            items:
              index % 2 === 0
                ? [{ productId: a.id, quantity: 1 }, { productId: b.id, quantity: 1 }]
                : [{ productId: b.id, quantity: 1 }, { productId: a.id, quantity: 1 }],
          }),
      ),
    );

    expect(responses.every((response) => response.status === 201)).toBe(true);
    expect(await stockOf(a.id)).toBe(40);
    expect(await stockOf(b.id)).toBe(40);
  });
});

describe('POST /api/orders - rollback da transação', () => {
  it('se der erro no meio da gravação, nada fica salvo (nem a compra, nem a baixa de estoque)', async () => {
    const produto = await createProduct({ stock: 5 });
    // Simula uma falha depois que a compra já foi inserida na transação
    const spy = vi.spyOn(OrderItem, 'bulkCreate').mockRejectedValueOnce(new Error('falha simulada'));

    const response = await api()
      .post('/api/orders')
      .send({ items: [{ productId: produto.id, quantity: 2 }] });

    spy.mockRestore();
    expect(response.status).toBe(500);
    expect(await countOrders()).toEqual({ orders: 0, items: 0 });
    expect(await stockOf(produto.id)).toBe(5);
  });

  it('o próprio banco impede estoque negativo (CHECK constraint)', async () => {
    const produto = await createProduct({ stock: 1 });
    await expect(produto.decrement('stock', { by: 2 })).rejects.toThrow(/products_stock_non_negative/);
    expect(await stockOf(produto.id)).toBe(1);
  });
});

describe('GET /api/orders - histórico', () => {
  it('lista as compras da mais recente para a mais antiga, com itens', async () => {
    const produto = await createProduct({ priceCents: 250, stock: 10 });
    await api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 1 }] });
    await api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 2 }] });

    const response = await api().get('/api/orders');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0].totalCents).toBe(500);
    expect(response.body[1].totalCents).toBe(250);
    expect(response.body[0].items[0]).toMatchObject({ quantity: 2, unitPriceCents: 250 });
    expect(response.body[0].createdAt).toBeDefined();
  });

  it('busca uma compra pelo id e devolve 404 se não existir', async () => {
    const produto = await createProduct();
    const created = await api().post('/api/orders').send({ items: [{ productId: produto.id, quantity: 1 }] });

    expect((await api().get(`/api/orders/${created.body.id}`)).status).toBe(200);
    expect((await api().get('/api/orders/9999')).status).toBe(404);
  });
});
