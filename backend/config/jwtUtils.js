import jwt from 'jsonwebtoken';

const placeholderPrefixes = [
  'change-me',
  'change_me',
  'changeme',
  'your-secret',
  'your_secret',
  'yoursecret',
  'example',
  'placeholder',
  'tu-clave',
  'tu_clave',
  'tu clave',
  'generar',
];

export const requireJwtSecret = () => {
  const secretKey = process.env.JWT_SECRET_KEY;
  const normalizedSecret = secretKey?.trim().toLowerCase() ?? '';

  // `some` devuelve true si la clave empieza con alguno de los prefijos de ejemplo.
  const isPlaceholder = placeholderPrefixes.some((prefix) =>
    // `startsWith` comprueba el comienzo del texto, no una coincidencia en cualquier lugar.
    normalizedSecret.startsWith(prefix),
  );

  // Rechaza una clave ausente, corta o que parezca un valor de documentación.
  if (
    !secretKey ||
    Buffer.byteLength(secretKey, 'utf8') < 32 ||
    isPlaceholder
  ) {
    // Detiene el inicio o la firma del token con una configuración insegura.
    throw new Error(
      'JWT_SECRET_KEY debe ser un secreto aleatorio de al menos 32 bytes, no un valor de ejemplo',
    );
  }

  // Devuelve la clave validada; nunca se envía al cliente.
  return secretKey;
};

// Firma una identidad mínima; el secreto solo vive en el backend.
export const generateToken = (user) => {
  // Estos datos son los "claims" que viajarán dentro del JWT.
  // El payload está codificado, no cifrado: no incluir contraseñas ni secretos.
  const payload = {
    // El middleware usa este ID para identificar al usuario en cada petición.
    id: user.id,
    // El email también puede ser leído por quien tenga el token.
    email: user.email,
  };

  // `jwt.sign` crea las tres partes del token y firma el payload con la clave secreta.
  return jwt.sign(
    payload,
    requireJwtSecret(),
    // La opción expira el token 24 horas después de su creación.
    { expiresIn: '24h' },
  );
};
