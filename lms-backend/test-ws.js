const https = require('https');
const { AccessToken } = require('livekit-server-sdk');

async function testWebSocketConnection() {
  const apiKey = 'API8KjZFqdXZAny';
  const apiSecret = 'ix0TsjkeB3nFun5yGjF48ByMDnY300xx7ieTH7Qskqq';
  const roomName = 'room-basics';
  const identity = 'test-user-101';
  const serverUrl = 'wss://webrtc.hacksinfo.org:15001';

  console.log('--- LIVEKIT WEBSOCKET HANDSHAKE VERIFICATION ---');
  console.log(`Server URL: ${serverUrl}`);
  console.log(`Room Name: ${roomName}`);
  console.log(`API Key: ${apiKey}`);

  // 1. Generate JWT
  const at = new AccessToken(apiKey, apiSecret, {
    identity,
    name: 'Test Student',
    ttl: '1h',
  });
  at.addGrant({
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  });
  const jwt = await at.toJwt();
  console.log(`Generated JWT (${jwt.length} chars): ${jwt.substring(0, 30)}...`);

  // 2. Perform WebSocket HTTP Upgrade Request
  const wsUrl = new URL(`${serverUrl.replace('wss://', 'https://')}/rtc?access_token=${jwt}&protocol=11`);
  console.log(`Connecting to URL: ${wsUrl.origin}${wsUrl.pathname}...`);

  const req = https.request(
    wsUrl,
    {
      headers: {
        Connection: 'Upgrade',
        Upgrade: 'websocket',
        'Sec-WebSocket-Key': 'dGhlIHNhbXBsZSBub25jZQ==',
        'Sec-WebSocket-Version': '13',
      },
    },
    (res) => {
      console.log(`HTTP Response Status Code: ${res.statusCode} ${res.statusMessage}`);
      console.log(`Response Headers:`, res.headers);
      if (res.statusCode === 101) {
        console.log(' SUCCESS: LiveKit WebSocket Handshake 101 Switching Protocols succeeded!');
      } else {
        console.error(` FAILURE: Unexpected status code: ${res.statusCode}`);
      }
      process.exit(0);
    }
  );

  req.on('error', (err) => {
    console.error(' WebSocket Connection Error:', err);
    process.exit(1);
  });

  req.end();
}

testWebSocketConnection();
