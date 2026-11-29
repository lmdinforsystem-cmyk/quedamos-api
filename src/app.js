import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { swaggerUi, swaggerSpec } from './config/swagger.js';
import router from './routes/router.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

// 1. Permite que el frontend (otro origen) llame a la API
app.use(cors({ origin: env.FRONTEND_URL }));

// 2. Convierte el body JSON de las peticiones en req.body
app.use(express.json());

// 3. Documentación interactiva de la API: http://localhost:3001/docs
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 4. Todas las rutas de la API cuelgan de /api
app.use('/api', router);

// 5. Si ninguna ruta coincide → 404 en JSON
app.use(notFound);

// 6. Manejador de errores: siempre el último
app.use(errorHandler);

export default app;