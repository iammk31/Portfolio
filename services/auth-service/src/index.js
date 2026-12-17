require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const authRoutes = require('./routes/auth.routes');

const PORT = Number(process.env.PORT || 4001);
const { app, logger, finalize } = createServiceApp('auth-service', { checkRabbit: true });

app.use('/api/v1/auth', authRoutes);
app.use('/', authRoutes);

finalize();

ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`auth-service listening on port ${PORT}`);
});
