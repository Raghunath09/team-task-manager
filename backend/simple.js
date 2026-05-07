const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World! Server is working!');
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Open your browser and go to: http://localhost:${PORT}`);
});