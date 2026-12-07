import { formatBRL, multiplyCents, sumCents } from '../src/utils/money';

describe('utilitários de dinheiro (centavos inteiros)', () => {
  it('mostra o problema do ponto flutuante que estamos evitando', () => {
    expect(0.1 + 0.2).not.toBe(0.3);
  });

  it('0,10 + 0,20 resulta exatamente em 0,30', () => {
    expect(sumCents([10, 20])).toBe(30);
    expect(formatBRL(sumCents([10, 20]))).toBe(formatBRL(30));
  });

  it('multiplica preço unitário por quantidade sem perder centavos', () => {
    expect(multiplyCents(1999, 3)).toBe(5997);
    expect(multiplyCents(10, 3)).toBe(30);
  });

  it('soma muitos valores pequenos sem acumular erro', () => {
    const tenCentsThousandTimes = Array.from({ length: 1000 }, () => 10);
    expect(sumCents(tenCentsThousandTimes)).toBe(10_000);
  });

  it('formata em reais no padrão brasileiro', () => {
    expect(formatBRL(1290).replace(/\s/g, ' ')).toBe('R$ 12,90');
  });
});
