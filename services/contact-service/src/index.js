require('dotenv').config();
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const routes = require('./routes/contact.routes');

const PORT = Number(process.env.PORT || 4006);
const { app, logger, finalize } = createServiceApp('contact-service', { checkRabbit: true });

app.use('/api/v1', routes);
app.use('/', routes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`contact-service listening on port ${PORT}`);
});
