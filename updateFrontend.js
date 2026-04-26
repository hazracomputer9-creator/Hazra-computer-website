const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'frontend/main');

function processHtmlFiles(directory) {
  const files = fs.readdirSync(directory);
  files.forEach(file => {
    const fullPath = path.join(directory, file);
    if (fs.statSync(fullPath).isDirectory()) return;
    if (!file.endsWith('.html')) return;

    let content = fs.readFileSync(fullPath, 'utf8');

    // Add dynamic-loader.js if not present
    if (!content.includes('dynamic-loader.js')) {
      content = content.replace('</head>', '  <script src="dynamic-loader.js" defer></script>\n</head>');
    }

    // Add data-image-tag to images automatically based on filename base
    // Example: <img src="assets/logo.png" -> data-image-tag="logo"
    // Also works for <img src="assets/service-cctv.jpg">
    content = content.replace(/<(img)\s+[^>]*src=["']([^"']+\/(.+?)\.[a-zA-Z0-9]+)["'][^>]*>/g, (match, tag, srcPath, basename) => {
      // If it already has data-image-tag, skip entirely
      if (match.includes('data-image-tag=')) return match;
      
      return match.replace('<img', `<img data-image-tag="${basename}"`);
    });

    // Also look for inline background images or div elements with specific classes that might have backgrounds
    // In index.html: <div class="hero-bg"><img src="assets/hero-bg.jpg"
    // So the img will receive data-image-tag="hero-bg". That works.

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated ${file}`);
  });
}

processHtmlFiles(dir);

console.log("Frontend update complete.");
