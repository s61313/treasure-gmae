const express = require('express');
const cors = require('cors');

require('./db'); // initialize database on startup

const authRoutes = require('./routes/auth');
const scoresRoutes = require('./routes/scores');

const app = express();

app.use(cors({ origin: /^http:\/\/localhost(:\d+)?$/ }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/scores', scoresRoutes);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
