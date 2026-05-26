const https = require('https');

const apiId = 'AKfycbxxlqCjC_fB2W4Kigc4wQ6wZ6_PZ8QzE_gWk0V3Q4b5_X3_2_2'; // Wait, let's find the API URL from src/lib/api.ts
// Let's first read src/lib/api.ts
const fs = require('fs');
const apiContent = fs.readFileSync('src/lib/api.ts', 'utf8');
console.log('API Content:', apiContent);

const match = apiContent.match(/GAS_WEBAPP_URL\s*=\s*['"](.*?)['"]/);
if (match) {
  const url = match[1];
  console.log('Fetching from URL:', url);
  https.get(url, (res) => {
    // If it's a redirect, follow it
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
      console.log('Redirecting to:', res.headers.location);
      https.get(res.headers.location, (res2) => {
        let data = '';
        res2.on('data', (chunk) => data += chunk);
        res2.on('end', () => {
          const json = JSON.parse(data);
          console.log('All worksheets data:', JSON.stringify(json.data, null, 2));
        });
      });
    } else {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        const json = JSON.parse(data);
        const item = json.find(d => d.Code === 'VP-0001');
        console.log('VP-0001 data:', JSON.stringify(item, null, 2));
      });
    }
  });
} else {
  console.log('Could not find API_URL');
}
