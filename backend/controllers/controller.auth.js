import jwt from 'jsonwebtoken';

export async function loginAdmin(req, res) {
  const { username, password } = req.body;
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  if (username !== expectedUser || password !== expectedPass) {
    return res.status(401).json({ message: 'Invalid admin credentials.' });
  }

  const secret = process.env.JWT_SECRET || 'tropixie-dev-secret';
  const token = jwt.sign({ role: 'admin', username }, secret, { expiresIn: '7d' });

  return res.json({
    token,
    username,
  });
}

export function verifyAdmin(req, res) {
  return res.json({
    authenticated: true,
    username: req.admin.username,
  });
}
