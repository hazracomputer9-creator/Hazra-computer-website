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

    // For desktop nav
    if (content.includes('class="desktop-nav">') && !content.includes('href="gallery.html"')) {
        content = content.replace('<a href="index.html#cyber-cafe"', '<a href="gallery.html" class="nav-link">Gallery</a>\n          <a href="index.html#cyber-cafe"');
        content = content.replace('<a href="#cyber-cafe"', '<a href="gallery.html" class="nav-link">Gallery</a>\n          <a href="#cyber-cafe"');
    }

    // For mobile nav
    if (content.includes('class="mobile-nav">') && !content.includes('>Gallery</a>')) {
        // Find mobile nav cyber-cafe link
        const target = '<a href="index.html#cyber-cafe"';
        const target2 = '<a href="#cyber-cafe"';
        
        if (content.includes(target)) {
           content = content.replace(target, '<a href="gallery.html" class="nav-link">Gallery</a>\n        <a href="index.html#cyber-cafe"');
        } else if (content.includes(target2)) {
           content = content.replace(target2, '<a href="gallery.html" class="nav-link">Gallery</a>\n        <a href="#cyber-cafe"');
        }
    }

    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Updated nav in ${file}`);
  });
}

processHtmlFiles(dir);

console.log("Nav update complete.");
