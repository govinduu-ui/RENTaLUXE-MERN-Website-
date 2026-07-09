import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import fs from 'fs';
import { db } from './db.ts';

async function startServer() {
  let envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    envPath = path.resolve(process.cwd(), '../.env');
  }
  dotenv.config({ path: envPath });
  await db.init();

  const app = express();
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  const authenticateUser = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({ error: 'not authorized' });
      return;
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const user = await db.users.findOne({ id: token });

    if (!user) {
      res.status(401).json({ error: 'not authorized' });
      return;
    }

    (req as any).user = user;
    next();
  };

  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = (req as any).user;
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'not authorized: admin access required' });
      return;
    }
    next();
  };

  app.post('/api/auth/register', async (req, res) => {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        res.status(400).json({ error: 'All fields are required.' });
        return;
      }

      const existing = await db.users.findOne({ email: email.toLowerCase() });
      if (existing) {
        res.status(400).json({ error: 'Email already registered.' });
        return;
      }

      const newUser = {
        id: 'user-' + Math.random().toString(36).substring(2, 11),
        name,
        email: email.toLowerCase(),
        passwordHash: password,
        role: 'user' as const,
        createdAt: new Date().toISOString()
      };

      const created = await db.users.create(newUser);
      res.status(201).json({
        token: created.id,
        user: { id: created.id, name: created.name, email: created.email, role: created.role }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }

      const user = await db.users.findOne({ email: email.toLowerCase() });
      if (!user || user.passwordHash !== password) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }

      res.json({
        token: user.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/auth/social-login', async (req, res) => {
    try {
      const { email, name, provider } = req.body;

      if (!email) {
        res.status(400).json({ error: 'Email is required for social login.' });
        return;
      }

      let user = await db.users.findOne({ email: email.toLowerCase() });
      if (!user) {
        const newUser = {
          id: 'user-' + Math.random().toString(36).substring(2, 11),
          name: name || email.split('@')[0],
          email: email.toLowerCase(),
          passwordHash: `social_${provider || 'unknown'}_${Math.random().toString(36).substring(2, 10)}`,
          role: 'user' as const,
          createdAt: new Date().toISOString()
        };
        user = await db.users.create(newUser);
      }

      res.json({
        token: user.id,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/auth/me', authenticateUser, async (req, res) => {
    const user = (req as any).user;
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  });

  app.get('/api/cars', async (req, res) => {
    try {
      const cars = await db.cars.find();
      res.json(cars);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/cars', authenticateUser, requireAdmin, async (req, res) => {
    try {
      const { name, type, price, transmission, fuel, imageUrl, specs } = req.body;

      if (!name || !type || !price || !transmission || !fuel || !imageUrl) {
        res.status(400).json({ error: 'All primary fields are required.' });
        return;
      }

      const newCar = {
        id: 'car-' + Math.random().toString(36).substring(2, 11),
        name,
        type,
        price: Number(price),
        transmission,
        fuel,
        imageUrl,
        available: true,
        specs: Array.isArray(specs) ? specs : specs ? [specs] : []
      };

      const created = await db.cars.create(newCar);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put('/api/cars/:id', authenticateUser, requireAdmin, async (req, res) => {
    try {
      const { name, type, price, transmission, fuel, imageUrl, available, specs } = req.body;

      const updated = await db.cars.updateOne(
        { id: req.params.id },
        {
          ...(name && { name }),
          ...(type && { type }),
          ...(price !== undefined && { price: Number(price) }),
          ...(transmission && { transmission }),
          ...(fuel && { fuel }),
          ...(imageUrl && { imageUrl }),
          ...(available !== undefined && { available: Boolean(available) }),
          ...(specs && { specs: Array.isArray(specs) ? specs : [specs] })
        }
      );

      if (!updated) {
        res.status(404).json({ error: 'Vehicle not found.' });
        return;
      }

      const car = await db.cars.findOne({ id: req.params.id });
      res.json(car);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete('/api/cars/:id', authenticateUser, requireAdmin, async (req, res) => {
    try {
      const success = await db.cars.deleteOne({ id: req.params.id });
      if (!success) {
        res.status(404).json({ error: 'Vehicle not found.' });
        return;
      }
      res.json({ success: true, message: 'Vehicle deleted successfully.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/reservations', authenticateUser, async (req, res) => {
    try {
      const user = (req as any).user;
      let reservations;

      if (user.role === 'admin') {
        reservations = await db.reservations.find();
      } else {
        reservations = await db.reservations.find({ userId: user.id });
      }

      res.json(reservations);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/reservations', authenticateUser, async (req, res) => {
    try {
      const { carId, startDate, endDate, customRequests } = req.body;
      const user = (req as any).user;

      if (!carId || !startDate || !endDate) {
        res.status(400).json({ error: 'Vehicle, start date, and end date are required.' });
        return;
      }

      const car = await db.cars.findOne({ id: carId });
      if (!car) {
        res.status(404).json({ error: 'Vehicle not found.' });
        return;
      }

      if (!car.available) {
        res.status(400).json({ error: 'This vehicle is currently unavailable for booking.' });
        return;
      }

      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      const totalCost = car.price * diffDays;

      const newReservation = {
        id: 'res-' + Math.random().toString(36).substring(2, 11),
        carId,
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        startDate,
        endDate,
        totalCost,
        status: 'Pending' as const,
        customRequests: Array.isArray(customRequests) ? customRequests : [],
        createdAt: new Date().toISOString()
      };

      const created = await db.reservations.create(newReservation);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.patch('/api/reservations/:id/status', authenticateUser, async (req, res) => {
    try {
      const { status } = req.body;
      const user = (req as any).user;

      if (!status || !['Pending', 'Approved', 'Completed', 'Cancelled'].includes(status)) {
        res.status(400).json({ error: 'Invalid reservation status.' });
        return;
      }

      const reservation = await db.reservations.findOne({ id: req.params.id });
      if (!reservation) {
        res.status(404).json({ error: 'Reservation not found.' });
        return;
      }

      if (user.role !== 'admin') {
        if (reservation.userId !== user.id) {
          res.status(403).json({ error: 'not authorized' });
          return;
        }
        if (status !== 'Cancelled') {
          res.status(400).json({ error: 'Users can only cancel reservations.' });
          return;
        }
        if (reservation.status === 'Completed') {
          res.status(400).json({ error: 'Completed reservations cannot be cancelled.' });
          return;
        }
      }

      const success = await db.reservations.updateOne({ id: req.params.id }, { status });
      if (!success) {
        res.status(500).json({ error: 'Failed to update reservation status.' });
        return;
      }

      const updatedRes = await db.reservations.findOne({ id: req.params.id });
      res.json(updatedRes);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/system/reset', async (req, res) => {
    try {
      await db.reset();
      res.json({ success: true, message: 'Database successfully reset to default project state.' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/system/status', (req, res) => {
    res.json({
      databaseMode: db.isMongo ? 'MongoDB Atlas (Connected)' : 'Local File JSON (db.json Fallback)',
      envVarDetected: !!(process.env.MONGO_URI || process.env.MONGODB_URI),
      serverTime: new Date().toISOString(),
      studentCredits: 'Created by LuxuryDrive Team (Web Programming CS-301)'
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
      root: path.join(process.cwd(), '../frontend'),
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), '../frontend/dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[LuxuryDrive Backend] Server running on http://0.0.0.0:${PORT}`);
    console.log(`[Database Mode] ${db.isMongo ? 'MongoDB' : 'Local db.json Fallback'}`);
  });
}

startServer().catch(err => {
  console.error('Fatal server startup error:', err);
});
