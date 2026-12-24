export type AppErrorReason =
  | 'VALIDATION'
  | 'DUPLICATE'
  | 'NOT_FOUND'
  | 'OUT_OF_STOCK'
  | 'PERSISTENCE';

export class AppError extends Error {
  constructor(
    public readonly reason: AppErrorReason,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
