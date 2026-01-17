// server.js
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const cors = require('cors');
const { log } = require('console');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// === Имитация данных в памяти ===
let users = [
  { id: 1, email: 'user1@example.com', password: '123' },
  { id: 2, email: 'user2@example.com', password: '123' },
  { id: 3, email: 'user3@example.com', password: '123' }
];

let ads = [
  {
    id: 1,
    title: 'Велосипед',
    description: 'Горный, в отличном состоянии',
    price: 15000,
    imageUrl: '',
    userId: 1,
    createdAt: new Date().toISOString()
  }
];

let nextUserId = 2;
let nextAdId = 2;

// === Вспомогательные функции ===
const findUserByEmail = (email) => users.find(u => u.email === email);

// Извлечь userId из токена
const getUserIdFromToken = (token) => {
  if (!token) return null;
  const userId = parseInt(token.replace('fake-jwt-token-', ''), 10);
  return !isNaN(userId) ? userId : null;
};

// === REST API ===

// Регистрация
app.post('/auth/register', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ errors: { email: 'Обязательно', password: 'Обязательно' } });
  }
  if (findUserByEmail(email)) {
    return res.status(400).json({ errors: { email: 'Уже существует' } });
  }
  const user = { id: nextUserId++, email, password };
  users.push(user);
  res.status(201).json({});
});

// Вход
app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = findUserByEmail(email);
  if (!user || user.password !== password) {
    return res.status(400).json({ errors: { non_field: 'Неверный email или пароль' } });
  }
  res.json({ token: 'fake-jwt-token-' + user.id });
});

// Получить все объявления
app.get('/ads', (req, res) => {
  res.json(ads);
});

// Получить свои объявления
app.get('/ads/me', (req, res) => {
  // Для простоты — считаем, что авторизован пользователь с id=1
  const myAds = ads
    .filter(ad => ad.userId === 1)
    .map(ad => ({ ...ad, ownerEmail: 'user@example.com' }));
  res.json(myAds);
});

// Создать объявление
app.post('/ads', (req, res) => {
  const { title, description, price, imageUrl } = req.body;
  const token = req.headers.authorization?.replace('Bearer ', '');
  const userId = getUserIdFromToken(token);
  
  if (!userId) {
    return res.status(401).json({ errors: { non_field: 'Требуется авторизация' } });
  }
  
  if (!title || !description || price == null) {
    return res.status(400).json({ errors: { title: 'Обязательно', description: 'Обязательно', price: 'Обязательно' } });
  }
  
  const newAd = {
    id: nextAdId++,
    title,
    description,
    price: Number(price),
    imageUrl: imageUrl || '',
    userId,
    createdAt: new Date().toISOString()
  };
  ads.unshift(newAd);

  // Рассылаем через WebSocket
  const payload = JSON.stringify(newAd);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });

  res.status(201).json(newAd);
});

// Удалить объявление
app.delete('/ads/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  ads = ads.filter(ad => ad.id !== id);
  res.status(204).end();
});

// Обновить объявление
app.put('/ads/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const index = ads.findIndex(ad => ad.id === id);
  if (index === -1) return res.status(404).end();

  const { title, description, price, imageUrl } = req.body;
  ads[index] = { 
    ...ads[index], 
    title, 
    description, 
    price: Number(price), 
    imageUrl: imageUrl || '' 
  };
  res.json(ads[index]);
});

// Получить одно объявление
app.get('/ads/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const ad = ads.find(a => a.id === id);
  if (!ad) return res.status(404).end();
  const owner = users.find(u => u.id === ad.userId);
  res.json({ ...ad, ownerEmail: owner ? owner.email : 'unknown@example.com' });
});

// === SPA Fallback — ОБЯЗАТЕЛЬНО ПОСЛЕДНИМ ===
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// === Запуск сервера ===
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Сервер запущен на http://localhost:${PORT}`);
  console.log(`📁 Статика из ./dist`);
  console.log(`📡 WebSocket: ws://localhost:${PORT}`);
});