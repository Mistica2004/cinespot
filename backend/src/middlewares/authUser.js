export function authUser(req, res, next) {
  const rawHeader = req.header('x-user-id');

  if (!rawHeader) {
    return res.status(401).json({
      error: 'No autorizado: falta la cabecera x-user-id'
    });
  }

  const trimmed = String(rawHeader).trim();
  if (!/^\d+$/.test(trimmed)) {
    return res.status(401).json({
      error: 'No autorizado: x-user-id debe ser un entero positivo'
    });
  }

  const userId = Number(trimmed);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(401).json({
      error: 'No autorizado: x-user-id no es válido'
    });
  }

  req.userId = userId;
  return next();
}