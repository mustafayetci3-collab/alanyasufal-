const crypto = require('crypto');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { passwordHash } = JSON.parse(event.body);
    const ADMIN_HASH = process.env.ADMIN_PASSWORD_HASH;

    if (!ADMIN_HASH) {
      return { statusCode: 500, body: JSON.stringify({ success: false, error: 'Admin yapılandırılmamış' }) };
    }

    const match = passwordHash === ADMIN_HASH;
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ success: match }),
    };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ success: false, error: e.message }) };
  }
};
