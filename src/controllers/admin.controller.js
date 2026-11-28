import * as adminService from '../services/admin.service.js';

//Lista los  usuarios registrados (solo admin)
export async function listUsers(req, res) {
  const users = await adminService.getAllUsers();
  res.status(200).json({ users });
}