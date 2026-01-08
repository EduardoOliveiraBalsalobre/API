import express, { Request, Response } from "express";
import cors from "cors";
import fs from "fs";
import path from "path";

const app = express();

app.use(cors());
app.use(express.json());

// Caminho correto para o Render
const DB_PATH = path.join(__dirname, "../db.json");

type DB = {
  products: any[];
  orders: any[];
};

function readDB(): DB {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(data: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// =====================
// PRODUTOS
// =====================
app.get("/products", (req: Request, res: Response) => {
  const db = readDB();
  res.json(db.products);
});

// =====================
// PEDIDOS
// =====================
app.post("/orders", (req: Request, res: Response) => {
  const db = readDB();

  const newOrder = {
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    ...req.body,
  };

  db.orders.push(newOrder);
  writeDB(db);

  res.status(201).json(newOrder);
});

app.get("/orders/:id", (req: Request, res: Response) => {
  const db = readDB();
  const order = db.orders.find((o) => o.id === req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Pedido não encontrado" });
  }

  res.json(order);
});

// =====================
// SERVIDOR
// =====================
const PORT = process.env.PORT || 3333;

app.listen(PORT, () => {
  console.log(`🔥 Backend rodando na porta ${PORT}`);
});
