/**
 * Erro de regra de negócio com status HTTP.
 * Os services lançam AppError e o middleware de erro transforma em resposta JSON.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
