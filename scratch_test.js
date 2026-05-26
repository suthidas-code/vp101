const https = require('https');

const urls = [
  'https://drive.google.com/thumbnail?id=13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1',
  'https://drive.google.com/uc?export=view&id=13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1',
  'https://lh3.googleusercontent.com/d/13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1'
];

function checkUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      console.log(`${url} -> Status: ${res.statusCode}, Headers: ${JSON.stringify(res.headers['location'] || '')}`);
      resolve();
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
