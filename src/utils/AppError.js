/**
 * Un error que sabe con qué código HTTP responder.
 *
 * Se lanza desde los servicios (throw) o los middlewares (next(error))
 * y lo convierte en respuesta el errorHandler.
 *
 * @example
 * throw new AppError('Esa actividad no existe', 404);   // en un servicio
 * return next(new AppError('No hay token', 401));       // en un middleware
 */
export default class AppError extends Error {
  /**
   * @param {string} message - Mensaje para el cliente
   * @param {number} statusCode - Código HTTP de la respuesta (400, 401, 403, 404...)
   */
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}