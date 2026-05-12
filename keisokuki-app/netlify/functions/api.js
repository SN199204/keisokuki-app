const GAS_WEB_APP_URL = process.env.GAS_WEB_APP_URL;
const API_TOKEN = process.env.API_TOKEN;

exports.handler = async function(event) {
  try {
    if (event.httpMethod !== 'POST') {
      return response(405, {
        ok: false,
        error: 'POSTのみ対応しています。'
      });
    }

    if (!GAS_WEB_APP_URL) {
      return response(500, {
        ok: false,
        error: 'GAS_WEB_APP_URLが設定されていません。'
      });
    }

    if (!API_TOKEN) {
      return response(500, {
        ok: false,
        error: 'API_TOKENが設定されていません。'
      });
    }

    const body = event.body ? JSON.parse(event.body) : {};

    const gasPayload = {
      ...body,
      token: API_TOKEN
    };

    const gasResponse = await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(gasPayload),
      redirect: 'follow'
    });

    const text = await gasResponse.text();

    let json;
    try {
      json = JSON.parse(text);
    } catch (parseError) {
      return response(502, {
        ok: false,
        error: 'Apps ScriptからJSON以外の応答が返りました。',
        raw: text.slice(0, 500)
      });
    }

    if (!json.ok) {
      return response(400, json);
    }

    return response(200, json);

  } catch (error) {
    return response(500, {
      ok: false,
      error: error.message || String(error)
    });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(body)
  };
}