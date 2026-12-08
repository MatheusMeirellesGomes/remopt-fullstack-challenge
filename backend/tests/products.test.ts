import { api, createProduct, resetDatabase } from './helpers';

beforeEach(async () => {
  await resetDatabase();
});

describe('GET /api/products', () => {
  it('lista produtos com nome, preço e estoque, em ordem alfabética', async () => {
    await createProduct({ name: 'Banana', priceCents: 790, stock: 30 });
    await createProduct({ name: 'Abacate', priceCents: 1200, stock: 0 });

    const response = await api().get('/api/products');

    expect(response.status).toBe(200);
    expect(response.body.data.map((p: { name: string }) => p.name)).toEqual(['Abacate', 'Banana']);
    expect(response.body.data[0]).toMatchObject({ name: 'Abacate', priceCents: 1200, stock: 0 });
    expect(response.body.pagination).toEqual({ page: 1, limit: 12, total: 2, totalPages: 1 });
  });

  it('busca por nome sem diferenciar maiúsculas', async () => {
    await createProduct({ name: 'Café torrado' });
    await createProduct({ name: 'Leite' });

    const response = await api().get('/api/products').query({ search: 'CAFÉ' });

    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].name).toBe('Café torrado');
  });

  it('lista categorias distintas e combina categoria, busca e paginação', async () => {
    await createProduct({ name: 'Café suave', category: 'Mercearia' });
    await createProduct({ name: 'Café torrado', category: 'Mercearia' });
    await createProduct({ name: 'Café gelado', category: 'Bebidas' });
    await createProduct({ name: 'Arroz', category: 'Mercearia' });

    const categories = await api().get('/api/products/categories');
    expect(categories.status).toBe(200);
    expect(categories.body).toEqual(['Bebidas', 'Mercearia']);

    const response = await api().get('/api/products').query({
      category: 'Mercearia', search: 'CAFÉ', page: 2, limit: 1,
    });
    expect(response.status).toBe(200);
    expect(response.body.data.map((product: { name: string }) => product.name)).toEqual(['Café torrado']);
    expect(response.body.pagination).toEqual({ page: 2, limit: 1, total: 2, totalPages: 2 });
  });

  it('trata % e _ da busca como texto comum', async () => {
    await createProduct({ name: 'Chocolate 70% cacau' });
    await createProduct({ name: 'Arroz' });

    const response = await api().get('/api/products').query({ search: '%' });
    expect(response.body.data).toHaveLength(1);
  });

  it('pagina os resultados', async () => {
    for (let i = 1; i <= 5; i++) await createProduct({ name: `Produto ${i}` });

    const response = await api().get('/api/products').query({ page: 2, limit: 2 });

    expect(response.body.data.map((p: { name: string }) => p.name)).toEqual(['Produto 3', 'Produto 4']);
    expect(response.body.pagination).toEqual({ page: 2, limit: 2, total: 5, totalPages: 3 });
  });

  it('recusa paginação inválida com 400', async () => {
    expect((await api().get('/api/products').query({ page: 0 })).status).toBe(400);
    expect((await api().get('/api/products').query({ limit: 500 })).status).toBe(400);
  });
});

describe('GET /api/products/meal-options', () => {
  it('lista os produtos classificados e devolve preço e estoque atuais', async () => {
    await createProduct({ name: 'Detergente' });
    const created = await api().post('/api/products').send({
      name: 'Alface', category: 'Hortifruti', mealGroup: 'vegetable', priceCents: 449, stock: 5,
    });
    expect(created.status).toBe(201);
    const updated = await api().put(`/api/products/${created.body.id}`).send({ priceCents: 399, stock: 0 });
    expect(updated.status).toBe(200);

    const response = await api().get('/api/products/meal-options');
    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      expect.objectContaining({ name: 'Alface', mealGroup: 'vegetable', priceCents: 399, stock: 0 }),
    ]);
  });
});

describe('GET /api/products/:id', () => {
  it('devolve o produto ou 404', async () => {
    const produto = await createProduct({ name: 'Arroz' });
    expect((await api().get(`/api/products/${produto.id}`)).body.name).toBe('Arroz');
    expect((await api().get('/api/products/9999')).status).toBe(404);
    expect((await api().get('/api/products/abc')).status).toBe(400);
  });
});

describe('POST e PUT /api/products (painel admin)', () => {
  it('cadastra um produto', async () => {
    const response = await api()
      .post('/api/products')
      .send({ name: 'Mel 300g', category: 'Mercearia', priceCents: 2590, stock: 7 });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ id: expect.any(Number), name: 'Mel 300g', priceCents: 2590, stock: 7 });
  });

  it('recusa dados inválidos com 400', async () => {
    const semNome = await api().post('/api/products').send({ priceCents: 100, stock: 1 });
    const precoNegativo = await api().post('/api/products').send({ name: 'X Y', priceCents: -1, stock: 1 });
    const precoDecimal = await api().post('/api/products').send({ name: 'X Y', priceCents: 10.5, stock: 1 });
    const estoqueNegativo = await api().post('/api/products').send({ name: 'X Y', priceCents: 100, stock: -3 });

    for (const response of [semNome, precoNegativo, precoDecimal, estoqueNegativo]) {
      expect(response.status).toBe(400);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    }
  });

  it('recusa nome repetido com 409', async () => {
    await createProduct({ name: 'Arroz' });
    const response = await api().post('/api/products').send({ name: 'Arroz', priceCents: 100, stock: 1 });
    expect(response.status).toBe(409);
  });

  it('edita preço e estoque', async () => {
    const produto = await createProduct({ priceCents: 100, stock: 1 });

    const response = await api().put(`/api/products/${produto.id}`).send({ priceCents: 150, stock: 20 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ priceCents: 150, stock: 20 });
  });

  it('edição: 404 para produto inexistente e 400 para corpo vazio', async () => {
    const produto = await createProduct();
    expect((await api().put('/api/products/9999').send({ stock: 1 })).status).toBe(404);
    expect((await api().put(`/api/products/${produto.id}`).send({})).status).toBe(400);
  });
});

describe('outras rotas', () => {
  it('GET /api/health responde ok', async () => {
    const response = await api().get('/api/health');
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('rota inexistente devolve 404 em JSON', async () => {
    const response = await api().get('/api/nao-existe');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
