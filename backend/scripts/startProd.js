// Cross-platform production entrypoint so `npm start` works on Windows, macOS, Linux, and Render.
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const app = require('../server');

app.startServer();
