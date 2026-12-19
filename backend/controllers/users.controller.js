import User from '../models/User.js'; // Importa el modelo de Sequelize para 'User'
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { Op } from 'sequelize';

// controllers/authController.js
import { DoLogin } from '../models/DoLogin.js';
import { generateToken } from '../config/jwtUtils.js';
import { sendPasswordResetEmail } from '../services/passwordResetMailer.js';

const createUser = async (req, res) => {
  const { email, name, password } = req.body;

  // Validación de campos
  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  try {
    // Verificar si ya existe un usuario con el mismo correo
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'El correo ya está registrado' });
    }

    // Genera un hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear el usuario en la base de datos
    const newUser = await User.create({
      email,
      name,
      password: hashedPassword, // Usamos la contraseña hasheada
    });

    res
      .status(201)
      .json({ message: 'Usuario creado', userId: newUser.id_users });
  } catch (error) {
    res
      .status(500)
      .json({ error: 'Error al crear usuario', message: error.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.userId, {
      attributes: ['id', 'name', 'email'],
    });

    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.status(200).json(user);
  } catch (error) {
    res
      .status(500)
      .json({ error: 'Error al obtener usuario', message: error.message });
  }
};

const doLogin = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  try {
    const user = await DoLogin(email, password);

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(401).json({ error: 'No se encontró el usuario' });
    }
    if (error.message === 'Incorrect password') {
      return res.status(401).json({ error: 'La contraseña es incorrecta' });
    }

    return res.status(500).json({ error: error.message });
  }
};

const forgotPassword = async (req, res) => {
  const email = String(req.body.email || '')
    .trim()
    .toLowerCase();

  if (!email) {
    return res.status(400).json({ error: 'Ingresá tu correo electrónico' });
  }

  try {
    const user = await User.findOne({ where: { email } });

    if (user) {
      const token = crypto.randomBytes(32).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

      await user.update({
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: new Date(Date.now() + 30 * 60 * 1000),
      });

      const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:3000')
        .replace(/\/+$/, '')
        .replace(/\/login$/, '');
      const resetUrl = `${frontendUrl}/reset-password?token=${token}`;
      await sendPasswordResetEmail({ to: user.email, resetUrl });
    }

    return res.status(200).json({
      message:
        'Si el correo existe, recibirás un enlace para restablecer tu contraseña.',
    });
  } catch (error) {
    console.error('Error al solicitar restablecimiento:', error);
    return res.status(500).json({
      error: 'No se pudo procesar la solicitud',
    });
  }
};

const resetPassword = async (req, res) => {
  const token = String(req.body.token || '').trim();
  const password = String(req.body.password || '');

  if (!token) {
    return res
      .status(400)
      .json({ error: 'El enlace de restablecimiento no es válido' });
  }

  if (password.length < 8) {
    return res.status(400).json({
      error: 'La contraseña debe tener al menos 8 caracteres',
    });
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpires: { [Op.gt]: new Date() },
      },
    });

    if (!user) {
      return res.status(400).json({
        error: 'El enlace venció o ya fue utilizado',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await user.update({
      password: hashedPassword,
      passwordResetTokenHash: null,
      passwordResetExpires: null,
    });

    return res.status(200).json({
      message: 'Contraseña actualizada correctamente',
    });
  } catch (error) {
    console.error('Error al restablecer contraseña:', error);
    return res.status(500).json({
      error: 'No se pudo restablecer la contraseña',
    });
  }
};

export { createUser, getCurrentUser, doLogin, forgotPassword, resetPassword };
