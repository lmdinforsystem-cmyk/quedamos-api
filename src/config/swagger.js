import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import { CATEGORIES } from './constants.js';
import { env } from './env.js';

/*
 * Configuración de Swagger (OpenAPI).
 *
 * La documentación de los endpoints está en los archivos YAML de src/docs/,
 * fuera del código. swagger-jsdoc los junta con esta configuración en un único
 * documento OpenAPI, y swagger-ui-express lo sirve como una web en /docs.
 */
const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Quedamos API',
      version: '1.0.0',
      description:
        'API para organizar actividades y conocer gente.\n\n' +
        'Para probar las rutas protegidas: haz login en **POST /api/auth/login**, ' +
        'copia el token de la respuesta y pégalo en el botón **Authorize**.',
    },
    servers: [{ url: `http://localhost:${env.PORT}`, description: 'Desarrollo' }],
    tags: [
      { name: 'Auth', description: 'Registro, login y usuario actual' },
      { name: 'Actividades', description: 'CRUD de actividades' },
      { name: 'Participaciones', description: 'Apuntarse, cancelar y mis actividades' },
      { name: 'Admin', description: 'Solo para administradores' },
    ],
    components: {
      securitySchemes: {
        // El token se envía en la cabecera "Authorization: Bearer <token>"
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
      schemas: {
        // Generado a partir de constants.js: las categorías están escritas una sola vez
        Category: { type: 'string', enum: [...CATEGORIES], example: 'deporte' },
      },
    },
    // Por defecto, todas las rutas piden token. Las públicas lo anulan con "security: []"
    security: [{ bearerAuth: [] }],
  },
  // Dónde está la documentación de los endpoints
  apis: ['./src/docs/*.yaml'],
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerUi, swaggerSpec };