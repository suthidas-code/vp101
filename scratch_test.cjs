const https = require('https');

const urls = [
  'https://lh3.googleusercontent.com/d/13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1=s1000',
  'https://lh3.googleusercontent.com/d/13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1=s0',
  'https://lh3.googleusercontent.com/d/13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1'
];

function checkUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let bodyLength = 0;
      res.on('data', (chunk) => {
        bodyLength += chunk.length;
      });
      res.on('end', () => {
        console.log(`${url}`);
        console.log(`  Status: ${res.statusCode}`);
        console.log(`  Content-Type: ${res.headers['content-type']}`);
        console.log(`  Actual Body Size: ${bodyLength} bytes`);
        resolve();
      });
    }).on('error', (e) => {
      console.log(`${url} -> Error: ${e.message}`);
      resolve();
    });
  });
}

async function run() {
  for (const url of urls) {
    await checkUrl(url);
  }
}

run();
