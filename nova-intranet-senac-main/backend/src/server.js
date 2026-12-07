import app from './app.js';

const port = Number(process.env.PORT || 4000);

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

app.listen(port, () => {
  console.log(` Backend API rodando em http://localhost:${port}`);
});
