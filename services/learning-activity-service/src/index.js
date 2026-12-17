require('dotenv').config();
const { createServiceApp, consumeEvents } = require('@portfolio/shared');
const routes = require('./routes/learningActivity.routes');
const { recordActivity } = require('./services/learningActivity.service');

const PORT = Number(process.env.PORT || 4007);
const { app, logger, finalize } = createServiceApp('learning-activity-service', {
  checkRedis: true,
  checkRabbit: true,
});

app.use('/api/v1', routes);
app.use('/', routes);

finalize();

consumeEvents('portfolio.activity_logs', ['#'], async (event) => {
  await recordActivity(event);
}).catch((err) => {
  logger.warn('RabbitMQ consumer init deferred', { error: err.message });
});

app.listen(PORT, () => {
  logger.info(`learning-activity-service listening on port ${PORT}`);
});
