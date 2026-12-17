const amqp = require('amqplib');

const EXCHANGE_NAME = 'portfolio.events';
let connection = null;
let channel = null;
let connecting = false;

async function ensureChannel() {
  const url = process.env.RABBITMQ_URL;
  if (!url) return null;
  if (channel) return channel;
  if (connecting) return null;

  connecting = true;
  try {
    connection = await amqp.connect(url);
    connection.on('error', (err) => {
      console.warn('[rabbitmq] Connection error:', err.message);
      channel = null;
      connection = null;
    });
    connection.on('close', () => {
      channel = null;
      connection = null;
    });
    channel = await connection.createChannel();
    await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: true });
    return channel;
  } catch (err) {
    console.warn('[rabbitmq] Connect failed:', err.message);
    channel = null;
    connection = null;
    return null;
  } finally {
    connecting = false;
  }
}

async function publishEvent(routingKey, payload) {
  try {
    const ch = await ensureChannel();
    if (!ch) return false;
    const message = {
      event: routingKey,
      timestamp: new Date().toISOString(),
      ...payload,
    };
    ch.publish(EXCHANGE_NAME, routingKey, Buffer.from(JSON.stringify(message)), {
      persistent: true,
      contentType: 'application/json',
    });
    return true;
  } catch (err) {
    console.warn('[rabbitmq] Publish failed:', err.message);
    return false;
  }
}

async function consumeEvents(queueName, bindingKeys, handler) {
  const connectWithRetry = async () => {
    try {
      const ch = await ensureChannel();
      if (!ch) {
        setTimeout(connectWithRetry, 5000);
        return;
      }
      await ch.assertQueue(queueName, { durable: true });
      for (const key of bindingKeys) {
        await ch.bindQueue(queueName, EXCHANGE_NAME, key);
      }
      ch.prefetch(10);
      await ch.consume(queueName, async (msg) => {
        if (!msg) return;
        try {
          const data = JSON.parse(msg.content.toString());
          await handler(data, msg.fields.routingKey);
          ch.ack(msg);
        } catch (err) {
          console.error('[rabbitmq] Consumer handler error:', err.message);
          ch.nack(msg, false, false);
        }
      });
      console.log(`[rabbitmq] Consuming ${queueName} on exchange ${EXCHANGE_NAME}`);
    } catch (err) {
      console.warn('[rabbitmq] Consumer setup failed, retrying in 5s:', err.message);
      setTimeout(connectWithRetry, 5000);
    }
  };
  await connectWithRetry();
}

function checkRabbitHealth() {
  return Boolean(connection && channel);
}

module.exports = {
  EXCHANGE_NAME,
  ensureChannel,
  publishEvent,
  consumeEvents,
  checkRabbitHealth,
};
