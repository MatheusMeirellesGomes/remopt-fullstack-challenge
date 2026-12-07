import { centsToInput, formatBRL, parseBRLToCents } from '@/utils/money';

const normalize = (text: string) => text.replace(/\s/g, ' ');

describe('formatBRL', () => {
  it('formata centavos como reais', () => {
    expect(normalize(formatBRL(1290))).toBe('R$ 12,90');
    expect(normalize(formatBRL(30))).toBe('R$ 0,30');
    expect(normalize(formatBRL(123456))).toBe('R$ 1.234,56');
  });
});

describe('parseBRLToCents', () => {
  it.each([
    ['12,90', 1290],
    ['12.90', 1290],
    ['0,1', 10],
    ['0,30', 30],
    ['1.234,56', 123456],
    ['R$ 5', 500],
    ['19,99', 1999],
  ])('"%s" vira %i centavos', (input, expected) => {
    expect(parseBRLToCents(input)).toBe(expected);
  });

  it.each(['', 'abc', '-5', '1,999', '12,90,1'])('recusa "%s"', (input) => {
    expect(parseBRLToCents(input)).toBeNull();
  });
});

describe('centsToInput', () => {
  it('converte centavos para o texto do formulário', () => {
    expect(centsToInput(1290)).toBe('12,90');
    expect(centsToInput(5)).toBe('0,05');
  });
});
