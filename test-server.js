// Add this to your browser console to debug the frontend URLs:

console.log(' FRONTEND DEBUG INFO');
console.log('=====================');

// Check environment variables
console.log('Environment Variables:');
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL);
console.log('REACT_APP_API_URL_2:', process.env.REACT_APP_API_URL_2);
console.log('Window location:', window.location.href);

// Test image URL construction
const testPaths = [
  '/uploads/odd-one-out-175446211906-984629219.jpeg',
  'uploads/odd-one-out-175446211906-984629219.jpeg'
];

console.log('\nTesting URL construction:');
testPaths.forEach(path => {
  const baseUrl = process.env.REACT_APP_API_URL_2 || 'http://localhost:5001';
  const fullUrl = path.startsWith('/') ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
  console.log(`${path} → ${fullUrl}`);
});

// Test server connectivity
async function testServerConnectivity() {
  const testUrls = [
    'http://localhost:5001/api/health',
    'http://localhost:5001/api/uploads/list',
    'http://localhost:5001/uploads/odd-one-out-175446211906-984629219.jpeg'
  ];

  console.log('\nTesting server connectivity:');
  for (const url of testUrls) {
    try {
      const response = await fetch(url, { method: 'HEAD' });
      console.log(`${response.ok ? '' : ''} ${url} - Status: ${response.status}`);
    } catch (error) {
      console.log(` ${url} - Error: ${error.message}`);
    }
  }
}

// Run connectivity test
testServerConnectivity();

// Test image loading
function testImageLoading(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      console.log(` Image loaded: ${url} (${img.width}x${img.height})`);
      resolve(true);
    };
    img.onerror = (error) => {
      console.log(` Image failed: ${url}`, error);
      resolve(false);
    };
    img.src = url;
  });
}

// Test sample image
testImageLoading('http://localhost:5001/uploads/odd-one-out-175446211906-984629219.jpeg');