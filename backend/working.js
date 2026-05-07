const express = require('express');
const app = express();

console.log('Starting server...');

app.get('/', (req, res) => {
    res.send('Hello! Server is working!');
});

app.listen(5000, () => {
    console.log('Server is running on http://localhost:5000');
});