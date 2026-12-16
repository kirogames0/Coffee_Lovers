// The Express app, without starting a server. server.js starts it; tests import it.
const path = require('path');
const express = require('express');
const cors = require('cors');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Express server & MongoDB are connected' });
});

app.use('/api/products', require('./routes/products'));                  // GET, POST (Task 3)
app.use('/api/products', require('./routes/products.update-delete'));    // PUT, DELETE (Task 4)
app.use('/api/orders', require('./routes/orders'));                      // second collection (Task 4)
app.use('/api/users', require('./routes/users'));                        // register and login

app.use('/api', notFound);   // unknown API route -> JSON 404 (static files are handled above)
app.use(errorHandler);       // must be last

module.exports = app;
