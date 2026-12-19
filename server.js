const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Archive est en ligne : http://localhost:${PORT}`);
});
