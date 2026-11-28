import mongoose from 'mongoose';
import { env } from '../config/env.js';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import { validatePassword } from '../utils/validators.js';
import { hashPassword } from '../services/auth.service.js';

// Crea el usuario admin con los datos del .env.
// Si ya existe un usuario con ese email, lo convierte en admin
async function createAdmin() {
    // 1. Comprobamos que están los datos necesarios
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
        throw new Error('Faltan ADMIN_EMAIL o ADMIN_PASSWORD en el .env');
    }

    const passwordError = validatePassword(env.ADMIN_PASSWORD);
    if (passwordError) {
        throw new Error(`ADMIN_PASSWORD no es válida: ${passwordError}`);
    }

    // 2. Conectamos a la base de datos
    await connectDB(env.MONGO_URI);

    // 3. Si ya existe, nos aseguramos de que es admin; si no, lo creamos
    const email = env.ADMIN_EMAIL.toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
        existing.role = 'admin';
        await existing.save();
        console.log(`El usuario ${email} ya existía: ahora es admin`);
    } else {
        await User.create({
            name: env.ADMIN_NAME,
            email,
            password: await hashPassword(env.ADMIN_PASSWORD),
            role: 'admin',
        });
        console.log(`Admin creado: ${email}`);
    }
}

// Ejecutamos el script y, pase lo que pase, cerramos la conexión
try {
    await createAdmin();
} catch (error) {
    console.error('No se pudo crear el admin:', error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}