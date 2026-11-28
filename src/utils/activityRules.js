// Comprueba si un usuario puede apuntarse a una actividad.
// Devuelve un mensaje de error, o null si puede.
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