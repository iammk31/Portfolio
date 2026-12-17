require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const routes = require('./routes/analyticsSettings.routes');

const PORT = Number(process.env.PORT || 4008);
const { app, logger, finalize } = createServiceApp('analytics-settings-service', {
  checkRedis: true,
  checkRabbit: true,
});

app.use('/api/v1', routes);
app.use('/', routes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`analytics-settings-service listening on port ${PORT}`);
});
