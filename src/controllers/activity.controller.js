import * as activityService from '../services/activity.service.js';

// GET /api/activities
// GET /api/activities?city=&category=&available=
export async function list(req, res) {
  const activities = await activityService.getActivities(req.query);
  res.status(200).json({ activities });
}

// GET /api/activities/:id
export async function getById(req, res) {
    const activity = await activityService.getActivityById(req.params.id);
    res.status(200).json({ activity });
}

// POST /api/activities
export async function create(req, res) {
    const {title, description, city, category, date, maxParticipants } = req.body ?? {}

    const activity = await activityService.createActivity(
        { title, description, city, category, date, maxParticipants },
        req.user.id
    );

    res.status(201).json({ activity });
}

// PATCH /api/activities/:id
// Modifica una actividad (solo el creador o un admin)
export async function update(req, res) {
    const activity = await activityService.updateActivity(req.params.id, req.body ?? {}, req.user);
    res.status(200).json({ activity });
}


// DELETE /api/activities/:id
// Borra una actividad (solo el creador o un admin)
export async function remove(req, res) {
    await activityService.deleteActivity(req.params.id, req.user);
    res.status(200).json({ message: 'Actividad eliminada' });
}

// POST /api/activities/:id/join
// Apunta al usuario logueado a la actividad
export async function join(req, res) {
  const activity = await activityService.joinActivity(req.params.id, req.user.id);
  res.status(200).json({ message: 'Te has apuntado a la actividad', activity });
}

// DELETE /api/activities/:id/leave
// Cancela la participación del usuario logueado
export async function leave(req, res) {
  const activity = await activityService.leaveActivity(req.params.id, req.user.id);
  res.status(200).json({ message: 'Has cancelado tu participación', activity });
}

// GET /api/activities/joined
// Lista las actividades en las que participa el usuario logueado
export async function joined(req, res) {
  const activities = await activityService.getJoinedActivities(req.user.id);
  res.status(200).json({ activities });
}