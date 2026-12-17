require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const routes = require('./routes/project.routes');

const PORT = Number(process.env.PORT || 4004);
const { app, logger, finalize } = createServiceApp('project-service', {
  checkRedis: true,
  checkRabbit: true,
});

app.use('/api/v1', routes);
app.use('/', routes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`project-service listening on port ${PORT}`);
});
