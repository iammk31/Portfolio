require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const routes = require('./routes/skillsExperience.routes');

const PORT = Number(process.env.PORT || 4003);
const { app, logger, finalize } = createServiceApp('skills-experience-service', {
  checkRedis: true,
  checkRabbit: true,
});

app.use('/api/v1', routes);
app.use('/', routes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`skills-experience-service listening on port ${PORT}`);
});
