import User from '../models/User.js';

// Lista todos los usuarios con sus datos públicos, los más recientes primero
export async function getAllUsers() {
  return User.find().select('name email role createdAt').sort({ createdAt: -1 });
}