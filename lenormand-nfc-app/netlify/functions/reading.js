const vercelHandler = require('../../api/reading');

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ error: '僅支援 POST 請求' }),
    };
  }

  let statusCode = 200;
  let payload = {};
  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      payload = data;
      return this;
    },
  };

  await vercelHandler({ method: 'POST', body: event.body }, mockRes);

  return {
    statusCode,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  };
};
