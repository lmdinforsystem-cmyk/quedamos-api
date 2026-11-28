import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import { canJoinActivity } from '../src/utils/activityRules.js';

// Ids de prueba con formato de ObjectId
const anaId = '6749c0aaaaaaaaaaaaaaaaaa';
const luisId = '6749c1bbbbbbbbbbbbbbbbbb';
const beaId = '6749c2cccccccccccccccccc';
const toId = (id) => new mongoose.Types.ObjectId(id);

// "Ahora" fijo, para que el resultado no dependa del día
const now = new Date('2026-11-01T12:00:00Z');

// Crea una actividad de Ana. Se pueden cambiar algunos datos en cada test
function activityOfAna(changes = {}) {
  return {
    creator: toId(anaId),
    date: new Date('2026-12-01T10:00:00Z'),
    maxParticipants: 2,
    participants: [],
    ...changes,
  };
}

describe('canJoinActivity', () => {
  it('permite apuntarse si se cumplen todas las reglas', () => {
    expect(canJoinActivity(activityOfAna(), luisId, now)).toBeNull();
  });

  it('rechaza una actividad que ya ha pasado', () => {
    const activity = activityOfAna({ date: new Date('2026-10-01T10:00:00Z') });
    expect(canJoinActivity(activity, luisId, now)).toBe('La actividad ya ha pasado');
  });

  it('rechaza apuntarse a la propia actividad', () => {
    expect(canJoinActivity(activityOfAna(), anaId, now)).toBe(
      'No puedes apuntarte a tu propia actividad'
    );
  });

  it('rechaza apuntarse dos veces', () => {
    const activity = activityOfAna({ participants: [{ user: toId(luisId) }] });
    expect(canJoinActivity(activity, luisId, now)).toBe('Ya estás apuntado a esta actividad');
  });

  it('rechaza una actividad completa', () => {
    const activity = activityOfAna({
      participants: [{ user: toId(luisId) }, { user: toId(beaId) }],
    });
    expect(canJoinActivity(activity, '6749c3dddddddddddddddddd', now)).toBe(
      'La actividad está completa'
    );
  });
});