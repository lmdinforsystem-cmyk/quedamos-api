import AppError from '../utils/AppError.js';
import { verifyToken } from '../utils/token.js';

/**
 * Saca el token de la cabecera "Authorization: Bearer <token>".
 *
 * @param {Object} req - La petición de Express
 * @returns {string|undefined} El token, o undefined si no viene
 */
function getToken(req) {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith('Bearer ')) {
    return authorization.split(' ')[1];
  }
  return undefined;
}

/**
 * Comprueba el token y guarda el usuario en req.user.
 *
 * Nunca responde directamente: si el token falta o no es válido,
 * pasa un AppError 401 al errorHandler con next(error).
 *
 * @param {Object} req - Lee la cabecera Authorization y rellena req.user
 * @param {Object} res - No lo usa
 * @param {Function} next - next() si el token es válido; next(error) si no
 */
export function isAuthenticated(req, res, next) {
  const token = getToken(req);
  if (!token) {
    return next(new AppError('No hay token de autenticación', 401));
  }

  try {
    // verifyToken LANZA un error si el token es falso o ha caducado
    const payload = verifyToken(token);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    next(new AppError('Token no válido o caducado', 401));
  }
}

/**
 * Solo deja pasar a los admin. Va siempre DESPUÉS de isAuthenticated.
 *
 * @param {Object} req - Lee req.user.role
 * @param {Object} res - No lo usa
 * @param {Function} next - next() si es admin; next(error 401) si no hay usuario; next(error 403) si no es admin
 */
export function isAdmin(req, res, next) {
  if (!req.user) {
    return next(new AppError('No hay token de autenticación', 401));
  }
  if (req.user.role !== 'admin') {
    return next(new AppError('No tienes permiso para realizar esta acción', 403));
  }
  next();
}