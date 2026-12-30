const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const applicationRoutes = require('./routes/applicationRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/applications', applicationRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});