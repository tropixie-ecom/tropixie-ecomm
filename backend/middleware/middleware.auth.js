import jwt from 'jsonwebtoken';

function getSecret() {
  return process.env.JWT_SECRET || 'tropixie-dev-secret';
}

/**
 * Protect admin routes with Bearer JWT authentication.
 */
export function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: missing token' });
  }

  const token = authHeader.slice(7);

  try {
    const decoded = jwt.verify(token, getSecret());
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: admin access required' });
    }
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Unauthorized: invalid or expired token' });
  }
}

/**
 * Optionally attach authenticated customer from x-customer-token or Bearer token.
 * Guests pass through with req.customer = null.
 */
export function optionalCustomerAuth(req, res, next) {
  const headerToken =
    req.headers['x-customer-token'] ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : '');

  if (!headerToken) {
    req.customer = null;
    return next();
  }

  try {
    const decoded = jwt.verify(headerToken, getSecret());
    if (decoded.role === 'customer') {
      req.customer = decoded;
    } else {
      req.customer = null;
    }
  } catch {
    req.customer = null;
  }
  next();
}

export function requireCustomer(req, res, next) {
  optionalCustomerAuth(req, res, () => {
    if (!req.customer) {
      return res.status(401).json({ message: 'Customer login required.' });
    }
    next();
  });
}
