import type { ErrorRequestHandler, RequestHandler } from 'express';
import { UniqueConstraintError, ValidationError as SequelizeValidationError } from 'sequelize';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

/** Formato padrão de erro devolvido pela API. */
function body(code: string, message: string, details?: unknown) {
  return { error: { code, message, ...(details !== undefined ? { details } : {}) } };
}

/** Rota que não existe -> 404 */
export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json(body('ROUTE_NOT_FOUND', `Rota não encontrada: ${req.method} ${req.path}`));
};

/**
 * Middleware de erro: TODO erro lançado nas rotas chega aqui
 * (o Express 5 já repassa erros de funções async automaticamente).
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  // Erros de validação de entrada (Zod) -> 400
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    res.status(400).json(body('VALIDATION_ERROR', details[0]?.message ?? 'Dados inválidos.', details));
    return;
  }

  // Erros de regra de negócio lançados pelos services
  if (error instanceof AppError) {
    res.status(error.statusCode).json(body(error.code, error.message, error.details));
    return;
  }

  // Nome de produto repetido (restrição UNIQUE do banco) -> 409
  if (error instanceof UniqueConstraintError) {
    res.status(409).json(body('CONFLICT', 'Já existe um registro com esse valor único (ex.: nome do produto).'));
    return;
  }

  if (error instanceof SequelizeValidationError) {
    res.status(400).json(body('VALIDATION_ERROR', error.errors[0]?.message ?? 'Dados inválidos.'));
    return;
  }

  // JSON mal formatado no corpo da requisição
  if (error instanceof SyntaxError && 'body' in error) {
    res.status(400).json(body('INVALID_JSON', 'O corpo da requisição não é um JSON válido.'));
    return;
  }

  console.error('[erro inesperado]', error);
  res.status(500).json(body('INTERNAL_ERROR', 'Erro interno no servidor. Tente novamente.'));
};
