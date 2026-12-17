require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const profileRoutes = require('./routes/profile.routes');

const PORT = Number(process.env.PORT || 4002);
const { app, logger, finalize } = createServiceApp('profile-service', {
  checkRedis: true,
  checkRabbit: true,
});

app.use('/api/v1', profileRoutes);
app.use('/', profileRoutes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`profile-service listening on port ${PORT}`);
});
