import jwt from 'jsonwebtoken';

function read(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  try { return jwt.verify(token, process.env.JWT_SECRET); } catch { return null; }
}

// Owner only. The role check matters now that customers get tokens too.
export function requireAdmin(req, res, next) {
  const d = read(req);
  if (d && d.role === 'admin') { req.admin = d; return next(); }
  res.status(401).json({ message: 'Login required' });
}

export function requireCustomer(req, res, next) {
  const d = read(req);
  if (d && d.role === 'customer') { req.customer = d; return next(); }
  res.status(401).json({ message: 'Login required' });
}

// Public routes: attach the customer if they are logged in, otherwise carry on.
export function optionalCustomer(req, _res, next) {
  const d = read(req);
  if (d && d.role === 'customer') req.customer = d;
  next();
}
