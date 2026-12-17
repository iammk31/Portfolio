require('dotenv').config();
const express = require('express');
const { createServiceApp, ensureChannel } = require('@portfolio/shared');
const routes = require('./routes/media.routes');
const { UPLOAD_DIR } = require('./services/media.service');

const PORT = Number(process.env.PORT || 4005);
const { app, logger, finalize } = createServiceApp('media-service', { checkRabbit: true });

app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/api/v1', routes);
app.use('/', routes);

finalize();
ensureChannel().catch(() => {});

app.listen(PORT, () => {
  logger.info(`media-service listening on port ${PORT}`);
});
