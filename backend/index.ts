import express from 'express';

const app = express();
const PORT = 3000;

app.use(express.json()); // Для роботи з JSON у запитах

app.get('/', (req, res) => {
  res.send('Сервер Express працює!');
});

app.listen(PORT, () => {
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});
