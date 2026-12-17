function formatLog(level, service, message, meta = {}) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    service,
    message,
    ...meta,
  });
}

function createLogger(serviceName = 'service') {
  return {
    info(message, meta) {
      console.log(formatLog('info', serviceName, message, meta));
    },
    warn(message, meta) {
      console.warn(formatLog('warn', serviceName, message, meta));
    },
    error(message, meta) {
      console.error(formatLog('error', serviceName, message, meta));
    },
  };
}

module.exports = { createLogger };
