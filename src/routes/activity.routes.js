import { Router } from "express";
import * as activityController from '../controllers/activity.controller.js';
import { isAuthenticated } from '../middlewares/auth.middleware.js';

const router = Router();


router.get('/joined', isAuthenticated, activityController.joined);

//consultar  es público: crear requiere login
router.get('/', activityController.list);
router.get('/:id', activityController.getById);

// Crear, modificar y borrar requieren login
router.post('/', isAuthenticated, activityController.create);
router.patch('/:id', isAuthenticated, activityController.update);
router.delete('/:id', isAuthenticated, activityController.remove);

// Participaciones: requieren login
router.post('/:id/join', isAuthenticated, activityController.join);
router.delete('/:id/leave', isAuthenticated, activityController.leave);


export default router;