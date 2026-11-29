/**
 * El usuario que viaja en el token y que isAuthenticated guarda en req.user.
 *
 * @typedef {Object} AuthUser
 * @property {string} id - Id del usuario
 * @property {"user"|"admin"} role - Rol del usuario
 */

/**
 * ¿Es este usuario el creador del recurso?
 *
 * @param {AuthUser} user - El usuario del token (req.user)
 * @param {Object|string} ownerId - El id del creador, como ObjectId o como texto
 * @returns {boolean} true si son el mismo usuario
 * @example
 * isOwner(req.user, activity.creator)
 */
export function isOwner(user, ownerId) {
  return user.id === ownerId.toString();
}

/**
 * ¿Puede editar o borrar el recurso? Solo su creador o un admin.
 *
 * @param {AuthUser} user - El usuario del token (req.user)
 * @param {Object|string} ownerId - El id del creador, como ObjectId o como texto
 * @returns {boolean} true si es el creador o si es admin
 */
export function isOwnerOrAdmin(user, ownerId) {
  return user.role === 'admin' || isOwner(user, ownerId);
}