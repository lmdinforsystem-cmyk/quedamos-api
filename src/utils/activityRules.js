/**
 * Comprueba si un usuario puede apuntarse a una actividad.
 *
 * Reglas, en este orden: la actividad no ha pasado, no es suya,
 * no está ya apuntado y quedan plazas.
 *
 * Es una función pura: no usa la base de datos. La actualización atómica de
 * joinActivity garantiza las mismas reglas; esta función explica cuál ha fallado.
 *
 * @param {Object} activity - La actividad (con creator, date, maxParticipants y participants)
 * @param {string} userId - El id del usuario que quiere apuntarse
 * @param {Date} [now=new Date()] - El momento actual; se puede pasar para testearla
 * @returns {string|null} El motivo por el que no puede apuntarse, o null si puede
 */
export function canJoinActivity(activity, userId, now = new Date()) {
  if (activity.date <= now) {
    return 'La actividad ya ha pasado';
  }
  if (activity.creator.toString() === userId) {
    return 'No puedes apuntarte a tu propia actividad';
  }

  const alreadyJoined = activity.participants.some((p) => p.user.toString() === userId);
  if (alreadyJoined) {
    return 'Ya estás apuntado a esta actividad';
  }

  if (activity.participants.length >= activity.maxParticipants) {
    return 'La actividad está completa';
  }

  return null;
}