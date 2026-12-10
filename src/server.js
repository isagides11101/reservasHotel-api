require('dotenv').config();
if (!process.env.JWT_SECRET) {
  console.error('Falta JWT_SECRET en el .env');
  process.exit(1);
}  
const app = require('./app');

const PUERTO = process.env.PORT || 3000;

app.listen(PUERTO, () => {
  console.log(`Servidor en http://localhost:${PUERTO}`);
});