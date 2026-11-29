/**
 * Categorías que se pueden asignar a una actividad.
 * Object.freeze impide que alguien las modifique por error.
 *
 * @type {ReadonlyArray<string>}
 */
export const CATEGORIES = Object.freeze([
  'deporte',
  'cultura',
  'ocio',
  'gastronomia',
  'juegos',
  'citas',
  'otros',
]);

/**
 * Comprueba si un valor es una categoría válida (sin distinguir mayúsculas).
 *
 * @param {*} value - Cualquier valor (por ejemplo, un query param)
 * @returns {boolean} true si es una de las CATEGORIES
 * @example
 * isCategory('Cultura') // true
 * isCategory('pesca')   // false
 */
export function isCategory(value) {
  return typeof value === 'string' && CATEGORIES.includes(value.toLowerCase());
}