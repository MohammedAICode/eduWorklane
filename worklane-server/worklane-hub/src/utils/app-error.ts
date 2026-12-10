import type { HttpStatus } from './constants/http-status.js';
import type { Message } from './constants/messages.js';

export class AppError extends Error {
  constructor(
    public readonly status: HttpStatus,
    public readonly appMessage: Message,
    public readonly data: Record<string, unknown> = {},
  ) {
    super(appMessage);
  }
}
