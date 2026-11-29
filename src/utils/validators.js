/**
 * Comprueba que la contraseña cumple los requisitos mínimos:
 * al menos 8 caracteres, una letra y un número.
 *
 * Se valida antes de cifrarla, porque Mongoose solo ve el hash (que siempre mide 60).
 *
 * @param {*} password - La contraseña recibida (puede ser de cualquier tipo)
 * @returns {string|null} Un mensaje de error, o null si es válida
 * @example
 * validatePassword('segura123') // null
 * validatePassword('abc')       // 'La contraseña debe tener al menos 8 caracteres'
 */
export function validatePassword(password) {
  if (typeof password !== 'string' || password.length === 0) {
    return 'La contraseña es obligatoria';
  }
  if (password.length < 8) {
    return 'La contraseña debe tener al menos 8 caracteres';
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return 'La contraseña debe contener al menos una letra y un número';
  }
  return null;
}

/**
 * Comprueba que un valor es una fecha válida y posterior a "now".
 *
 * @param {*} value - La fecha recibida (texto, número o Date)
 * @param {Date} [now=new Date()] - El momento actual; se puede pasar para testearla
 * @returns {boolean} true si es una fecha válida y futura
 * @example
 * isFutureDate('2027-01-15T10:00:00Z') // true
 * isFutureDate('patata')               // false
 */
export function isFutureDate(value, now = new Date()) {
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date > now;
}