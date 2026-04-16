import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-military';

// Database Setup
const db = new Database('military.db');
db.pragma('journal_mode = WAL');

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT CHECK(role IN ('ADMIN', 'COMMANDER', 'LOGISTICS')),
    base TEXT
  );

  CREATE TABLE IF NOT EXISTS assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    type TEXT CHECK(type IN ('VEHICLE', 'WEAPON', 'AMMO')),
    quantity INTEGER,
    base TEXT,
    status TEXT DEFAULT 'AVAILABLE'
  );

  CREATE TABLE IF NOT EXISTS transfers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER,
    from_base TEXT,
    to_base TEXT,
    quantity INTEGER,
    status TEXT DEFAULT 'PENDING',
    requester_id INTEGER,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(asset_id) REFERENCES assets(id)
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    asset_id INTEGER,
    assigned_to TEXT,
    quantity INTEGER,
    purpose TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(asset_id) REFERENCES assets(id)
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    action TEXT,
    details TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed Initial Data if empty
const userCount = (db.prepare('SELECT COUNT(*) as count FROM users').get() as any).count;
if (userCount === 0) {
  const salt = bcrypt.genSaltSync(10);
  const adminPass = bcrypt.hashSync('admin123', salt);
  const cmdPass = bcrypt.hashSync('commander123', salt);
  const logPass = bcrypt.hashSync('logistics123', salt);

  db.prepare('INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)').run('admin', adminPass, 'ADMIN', 'HQ');
  db.prepare('INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)').run('cmd_alpha', cmdPass, 'COMMANDER', 'Alpha Base');
  db.prepare('INSERT INTO users (username, password, role, base) VALUES (?, ?, ?, ?)').run('log_oscar', logPass, 'LOGISTICS', 'Oscar Depot');

  // Initial Assets
  db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run('M1 Abrams', 'VEHICLE', 12, 'Alpha Base');
  db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run('Humvee', 'VEHICLE', 45, 'Alpha Base');
  db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run('M4 Carbine', 'WEAPON', 450, 'Alpha Base');
  db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run('5.56mm NATO', 'AMMO', 50000, 'Oscar Depot');
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Auth Middleware (Bypassed for open access)
  const authenticateToken = (req: any, res: any, next: any) => {
    // Default to admin user for all requests
    req.user = { id: 1, username: 'admin', role: 'ADMIN', base: 'HQ' };
    next();
  };

  const checkRole = (roles: string[]) => (req: any, res: any, next: any) => {
    // Bypass role checks
    next();
  };

  // API Routes
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username) as any;

    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role, base: user.base }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username, role: user.role, base: user.base } });
  });

  app.get('/api/assets', authenticateToken, (req: any, res) => {
    const assets = db.prepare('SELECT * FROM assets').all();
    res.json(assets);
  });

  app.post('/api/assets/purchase', authenticateToken, checkRole(['ADMIN', 'LOGISTICS']), (req: any, res) => {
    const { name, type, quantity, base } = req.body;
    db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run(name, type, quantity, base);
    
    db.prepare('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)').run(
      req.user.id,
      'PURCHASE',
      `Purchased ${quantity} of ${name} for ${base}`
    );
    
    res.json({ success: true });
  });

  app.post('/api/transfers', authenticateToken, checkRole(['ADMIN', 'COMMANDER', 'LOGISTICS']), (req: any, res) => {
    const { assetId, fromBase, toBase, quantity } = req.body;
    
    // Check stock
    const asset = db.prepare('SELECT * FROM assets WHERE id = ? AND base = ?').get(assetId, fromBase) as any;
    if (!asset || asset.quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient quantity at source base' });
    }

    // Execute transfer logic
    const transaction = db.transaction(() => {
      // Deduct from source
      db.prepare('UPDATE assets SET quantity = quantity - ? WHERE id = ?').run(quantity, assetId);
      
      // Check if target already has this asset
      const targetAsset = db.prepare('SELECT id FROM assets WHERE name = ? AND type = ? AND base = ?').get(asset.name, asset.type, toBase) as any;
      if (targetAsset) {
        db.prepare('UPDATE assets SET quantity = quantity + ? WHERE id = ?').run(quantity, targetAsset.id);
      } else {
        db.prepare('INSERT INTO assets (name, type, quantity, base) VALUES (?, ?, ?, ?)').run(asset.name, asset.type, quantity, toBase);
      }

      db.prepare('INSERT INTO transfers (asset_id, from_base, to_base, quantity, requester_id) VALUES (?, ?, ?, ?, ?)').run(
        assetId, fromBase, toBase, quantity, req.user.id
      );

      db.prepare('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)').run(
        req.user.id,
        'TRANSFER',
        `Transferred ${quantity} units of ${asset.name} from ${fromBase} to ${toBase}`
      );
    });

    transaction();
    res.json({ success: true });
  });

  app.post('/api/assignments', authenticateToken, checkRole(['ADMIN', 'COMMANDER']), (req: any, res) => {
    const { assetId, assignedTo, quantity, purpose } = req.body;
    const asset = db.prepare('SELECT * FROM assets WHERE id = ?').get(assetId) as any;
    
    if (!asset || asset.quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    const transaction = db.transaction(() => {
      db.prepare('UPDATE assets SET quantity = quantity - ? WHERE id = ?').run(quantity, assetId);
      db.prepare('INSERT INTO assignments (asset_id, assigned_to, quantity, purpose) VALUES (?, ?, ?, ?)').run(
        assetId, assignedTo, quantity, purpose
      );
      
      db.prepare('INSERT INTO audit_logs (user_id, action, details) VALUES (?, ?, ?)').run(
        req.user.id,
        'ASSIGNMENT',
        `Assigned ${quantity} of asset ID ${assetId} to ${assignedTo} for ${purpose}`
      );
    });

    transaction();
    res.json({ success: true });
  });

  app.get('/api/dashboard/stats', authenticateToken, (req, res) => {
    const totalAssets = db.prepare('SELECT SUM(quantity) as total FROM assets').get() as any;
    const assetsByBase = db.prepare('SELECT base, SUM(quantity) as total FROM assets GROUP BY base').all();
    const assetsByType = db.prepare('SELECT type, SUM(quantity) as total FROM assets GROUP BY type').all();
    const recentLogs = db.prepare('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 10').all();
    
    res.json({
      total: totalAssets.total || 0,
      byBase: assetsByBase,
      byType: assetsByType,
      recentLogs
    });
  });

  // Vite integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Military Asset Management System running on http://localhost:${PORT}`);
  });
}

startServer();
