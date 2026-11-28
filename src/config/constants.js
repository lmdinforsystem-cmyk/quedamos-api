// Valores permitidos, definidos UNA sola vez.
// Object.freeze impide que alguien los modifique por error
export const CATEGORIES = Object.freeze([
    'deporte',
    'cultura',
    'ocio',
    'gastronomia',
    'juegos',
    'citas',
    'otros'
]);

// Comprueba si un valor es una categoría válida (sin importar mayúsculas)
export function isCategory(value) {
    return typeof value === 'string' && CATEGORIES.includes(value.toLocaleLowerCase());
}