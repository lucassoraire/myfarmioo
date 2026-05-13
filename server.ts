import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database("myfarmio.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS farms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    surface REAL,
    location TEXT,
    planting_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS crops (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farm_id INTEGER,
    name TEXT NOT NULL,
    variety TEXT,
    planted_at DATE,
    expected_harvest_at DATE,
    FOREIGN KEY (farm_id) REFERENCES farms(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    farm_id INTEGER,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'pending',
    due_date DATE,
    FOREIGN KEY (farm_id) REFERENCES farms(id)
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT, -- seeds, fertilizer, tools, etc.
    quantity REAL,
    unit TEXT,
    min_stock REAL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS finances (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT CHECK(type IN ('income', 'expense')),
    category TEXT,
    amount REAL,
    description TEXT,
    date DATE DEFAULT CURRENT_DATE
  );
`);

// Seed data if empty
const farmCount = db.prepare("SELECT count(*) as count FROM farms").get() as { count: number };
if (farmCount.count === 0) {
  db.prepare("INSERT INTO farms (name, surface, location, planting_type) VALUES (?, ?, ?, ?)").run(
    "Huerta Norte", 50.5, "Zona Rural A", "Orgánico"
  );
  db.prepare("INSERT INTO inventory (name, category, quantity, unit, min_stock) VALUES (?, ?, ?, ?, ?)").run(
    "Semillas de Tomate", "seeds", 100, "g", 20
  );
  db.prepare("INSERT INTO inventory (name, category, quantity, unit, min_stock) VALUES (?, ?, ?, ?, ?)").run(
    "Fertilizante Orgánico", "fertilizer", 5, "kg", 10
  );
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // API Routes
  app.get("/api/dashboard/stats", (req, res) => {
    const totalYield = 1250; // Mocked for now
    const activeZones = db.prepare("SELECT count(*) as count FROM farms").get() as { count: number };
    const pendingTasks = db.prepare("SELECT count(*) as count FROM tasks WHERE status = 'pending'").get() as { count: number };
    const lowStockAlerts = db.prepare("SELECT count(*) as count FROM inventory WHERE quantity <= min_stock").get() as { count: number };

    res.json({
      totalYield,
      activeZones: activeZones.count,
      alerts: pendingTasks.count + lowStockAlerts.count,
      pendingTasks: pendingTasks.count,
      lowStock: lowStockAlerts.count
    });
  });

  app.get("/api/farms", (req, res) => {
    const rows = db.prepare("SELECT * FROM farms").all();
    res.json(rows);
  });

  app.post("/api/farms", (req, res) => {
    const { name, surface, location, planting_type } = req.body;
    const info = db.prepare("INSERT INTO farms (name, surface, location, planting_type) VALUES (?, ?, ?, ?)").run(name, surface, location, planting_type);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/tasks", (req, res) => {
    const rows = db.prepare("SELECT tasks.*, farms.name as farm_name FROM tasks LEFT JOIN farms ON tasks.farm_id = farms.id").all();
    res.json(rows);
  });

  app.post("/api/tasks", (req, res) => {
    const { farm_id, title, description, status, due_date } = req.body;
    const info = db.prepare("INSERT INTO tasks (farm_id, title, description, status, due_date) VALUES (?, ?, ?, ?, ?)").run(farm_id, title, description, status, due_date);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/inventory", (req, res) => {
    const rows = db.prepare("SELECT * FROM inventory").all();
    res.json(rows);
  });

  app.get("/api/finances", (req, res) => {
    const rows = db.prepare("SELECT * FROM finances").all();
    res.json(rows);
  });

  app.post("/api/finances", (req, res) => {
    const { type, category, amount, description } = req.body;
    const info = db.prepare("INSERT INTO finances (type, category, amount, description) VALUES (?, ?, ?, ?)").run(type, category, amount, description);
    res.json({ id: info.lastInsertRowid });
  });

  // Weather Proxy
  app.get("/api/weather", async (req, res) => {
    const { lat, lon } = req.query;
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing Weather API Key" });
    }
    try {
      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=es`);
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
