import AppError from './AppError.js';
import { isCategory } from '../config/constants.js';

// Escapa los caracteres especiales de las expresiones regulares (. * + ? ( ) ...)
// para que el texto del usuario se busque tal cual
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Convierte los query params en un filtro de MongoDB.
// Lanza un AppError 400 si algún valor no es válido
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