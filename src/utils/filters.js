import AppError from './AppError.js';
import { isCategory } from '../config/constants.js';

/**
 * Escapa los caracteres especiales de las expresiones regulares,
 * para que el texto del usuario se busque tal cual.
 *
 * @param {string} text - El texto que escribió el usuario
 * @returns {string} El texto con los caracteres especiales escapados
 * @example
 * escapeRegex('.*') // '\\.\\*'
 */
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
/**
 * Convierte los query params del listado en un filtro de MongoDB.
 *
 * @param {Object} [query={}] - Los query params (req.query)
 * @param {string} [query.city] - Ciudad exacta, sin distinguir mayúsculas
 * @param {string} [query.category] - Una de las CATEGORIES
 * @param {"true"|"false"} [query.available] - "true" para ver solo las que tienen plazas
 * @returns {Object} El filtro para Activity.find()
 * @throws {AppError} 400 si algún valor no es válido
 * @example
 * buildActivityFilter({ category: 'cultura' }) // { category: 'cultura' }
 */
export function buildActivityFilter(query = {}) {
  const filter = {};
  const { city, category, available } = query;

  // ?city=bilbao → ciudad exacta, sin importar mayúsculas
  if (city !== undefined) {
    if (typeof city !== 'string' || city.trim() === '') {
      throw new AppError('El filtro de ciudad no es válido', 400);
    }
    filter.city = { $regex: `^${escapeRegex(city.trim())}$`, $options: 'i' };
  }

  // ?category=cultura → solo categorías de la lista
  if (category !== undefined) {
    if (!isCategory(category)) {
      throw new AppError(`La categoría "${category}" no existe`, 400);
    }
    filter.category = category.toLowerCase();
  }

  // ?available=true → solo actividades con plazas libres
  if (available !== undefined) {
    if (available !== 'true' && available !== 'false') {
      throw new AppError('El filtro available debe ser true o false', 400);
    }
    if (available === 'true') {
      filter.$expr = { $lt: [{ $size: '$participants' }, '$maxParticipants'] };
    }
  }

  return filter;
}