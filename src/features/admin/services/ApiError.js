/** Error standar dari API (docs/api.md): status HTTP, code mesin, pesan, dan details per field untuk 422. */
export class ApiError extends Error {
  /**
   * @param {number} status 0 = gagal menjangkau server
   * @param {string} code
   * @param {string} message
   * @param {{ details?: Record<string, string[]>, retryAfter?: number|null }} [extra]
   */
  constructor(status, code, message, { details = null, retryAfter = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.retryAfter = retryAfter;
  }
}
