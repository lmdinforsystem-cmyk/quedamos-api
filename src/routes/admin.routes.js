import { Router } from "express";
import * as adminController from '../controllers/admin.controller.js';
import { isAuthenticated, isAdmin } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas de este archivo exigen login y rol admin
router.use(isAuthenticated, isAdmin);

// GET /api/admin/users → listado de usuarios
router.get('/users', adminController.listUsers);

export default router;