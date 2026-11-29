import AppError from '../utils/AppError.js';

/**
 * Si ninguna ruta ha respondido, la ruta no existe: responde 404.
 *
 * @param {Object} req - La petición de Express
 * @param {Object} res - Responde con un 404 en JSON
 */
export function notFound(req, res) {
    res.status(404).json({ error: 'Ruta no encontrada' });
}

/**
 * Manejador de errores centralizado.
 *
 * Traduce cada tipo de error a una respuesta { error }:
 * AppError → su código · ValidationError → 400 · código 11000 → 409 ·
 * CastError → 400 · JSON mal escrito → 400 · cualquier otro → 500 (sin detalles).
 *
 * Express lo reconoce como manejador de errores porque recibe 4 parámetros.
 * Va el ÚLTIMO en app.js.
 *
 * @param {Error} err - El error lanzado (throw) o pasado con next(error)
 * @param {Object} req - No lo usa
 * @param {Object} res - Responde con el código y el mensaje correspondientes
 * @param {Function} next - Obligatorio en la firma (4 parámetros), aunque no se use
 */
// eslint-disable-next-line no-unused-vars

export function errorHandler(err, req, res, next) {
    //erores propios lanzados desde los servicios
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ error: err.message });
    }


    //Errores de validación del esquema de Mongoose
    if (err.name === 'ValidationError') {
        const details = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ error: 'Datos no válidos', details });
    }

    //Valor repetido en un campo  unique (por ejemplo, el email)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res.status(409).json({ error: `Ya existe un registro con ese ${field}` });
    }

    //Id con formato no válido 
    if (err.name === 'CastError') {
        return res.status(400).json({ error: 'Identificador no válido' });
    }

    //JSON mal escrito en el body
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El JSON enviado no es válido' });
    }

    //Cualquier otro error
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
}

