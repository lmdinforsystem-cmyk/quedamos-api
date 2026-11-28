import { describe, it, expect } from 'vitest';
import { buildActivityFilter } from '../src/utils/filters.js';
import AppError from '../src/utils/AppError.js';

describe('buildActivityFilter', () => {
  it('sin parámetros devuelve un filtro vacío (todas las actividades)', () => {
    expect(buildActivityFilter({})).toEqual({});
  });

  it('filtra por ciudad sin distinguir mayúsculas', () => {
    expect(buildActivityFilter({ city: 'Bilbao' })).toEqual({
      city: { $regex: '^Bilbao$', $options: 'i' },
    });
  });

  it('escapa los caracteres especiales de la ciudad', () => {
    expect(buildActivityFilter({ city: '.*' }).city.$regex).toBe('^\\.\\*$');
  });

  it('acepta una categoría válida y la pasa a minúsculas', () => {
    expect(buildActivityFilter({ category: 'Cultura' })).toEqual({ category: 'cultura' });
  });

  it('rechaza una categoría que no existe con un 400', () => {
    expect(() => buildActivityFilter({ category: 'pesca' })).toThrow(AppError);
    expect(() => buildActivityFilter({ category: 'pesca' })).toThrow('La categoría "pesca" no existe');
  });

  it('available=true añade la condición de plazas libres', () => {
    expect(buildActivityFilter({ available: 'true' })).toHaveProperty('$expr');
  });

  it('rechaza un valor de available que no es true ni false', () => {
    expect(() => buildActivityFilter({ available: 'quizas' })).toThrow(AppError);
  });
});