require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const { sequelize } = require('./models');

//ROUTES
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const brandRoutes = require('./routes/brandRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const cartRoutes = require('./routes/cartRoutes');
const orderRoutes = require('./routes/orderRoutes');
const membershipRoutes = require('./routes/membershipRoutes');
const initRoutes = require('./routes/initRoutes');
const searchRoutes = require('./routes/searchRoutes');
const userRoutes = require('./routes/userRoutes');
const statsRoutes = require('./routes/statsRoutes');


const app = express();

//MIDDLEWARES
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

//ROUTE MOUNTING
app.use('/auth', authRoutes);
app.use('/products', productRoutes);       
app.use('/brands', brandRoutes);
app.use('/categories', categoryRoutes);
app.use('/cart', cartRoutes);
app.use('/orders', orderRoutes);
app.use('/memberships', membershipRoutes);
app.use('/init', initRoutes);
app.use('/search', searchRoutes);
app.use('/users', userRoutes);
app.use('/orders', orderRoutes);
app.use('/stats', statsRoutes);





//HEALTH CHECK
app.get('/', (req, res) => {
  res.json({
    status: 'success',
    message: 'Backend API is running smoothly'
  });
});

//START SERVER
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected');
  } catch (err) {
    console.error('Database connection failed:', err.message);
  }

  console.log(`Backend running on port ${PORT}`);
});
