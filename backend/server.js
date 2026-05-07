const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running!' });
});

// Test database connection separately
const testDb = async () => {
  try {
    const sequelize = require('./config/database');
    await sequelize.authenticate();
    console.log('✅ Database connected!');
    return sequelize;
  } catch (error) {
    console.error('❌ Database error:', error.message);
    return null;
  }
};

const PORT = process.env.PORT || 5000;

testDb().then((sequelize) => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
  });
});