import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Crea un token JWT firmado con el id y el rol del usuario.
 *
 * El token caduca según JWT_EXPIRES_IN (1 día por defecto).
 * No incluye datos sensibles: un JWT se puede leer, aunque no modificar.
 *
 * @param {Object} user - El usuario de la base de datos
 * @param {Object} user._id - Su id (ObjectId)
 * @param {"user"|"admin"} user.role - Su rol
 * @returns {string} El token firmado
 */
export function generateToken(user) {
  return jwt.sign(
    { id: user._id.toString(), role: user.role }, // contenido: nada sensible
    env.JWT_SECRET, // clave secreta para firmar
    { expiresIn: env.JWT_EXPIRES_IN } // caducidad
  );
}

/**
 * Comprueba la firma y la caducidad de un token.
 *
 * @param {string} token - El token recibido en la cabecera Authorization
 * @returns {{id: string, role: string}} El contenido del token
 * @throws {Error} Si el token es falso, está manipulado o ha caducado
 */
export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}