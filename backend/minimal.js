const express = require('express');
const app = express();

console.log("Starting server...");

app.get('/', (req, res) => {
  res.send('Server is working!');
});

const server = app.listen(5000, '0.0.0.0', () => {
  console.log('Server started on port 5000');
  console.log('Visit: http://localhost:5000');
});

server.on('error', (err) => {
  console.log('Server error:', err.message);
});