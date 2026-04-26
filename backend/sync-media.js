const fs = require('fs');
const path = require('path');

const FRONTEND_DIR = path.join(__dirname, '../frontend/main');
const DB_PATH = path.join(__dirname, 'data/media.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

const extractMedia = () => {
  const mediaMap = new Map();
  const htmlFiles = fs.readdirSync(FRONTEND_DIR).filter(file => file.endsWith('.html'));

  htmlFiles.forEach(file => {
    const content = fs.readFileSync(path.join(FRONTEND_DIR, file), 'utf8');
    
    // Simple regex to find data-key and src/style
    // Matches: <img ... data-key="my-key" ... src="assets/my-img.jpg" ... >
    const imgRegex = /<img[^>]*data-key="([^"]+)"[^>]*src="([^"]+)"/g;
    let match;
    while ((match = imgRegex.exec(content)) !== null) {
      let [_, key, url] = match;
      if (!url.startsWith('/') && !url.startsWith('http')) url = '/' + url;
      if (!mediaMap.has(key)) {
        mediaMap.set(key, {
          id: `sync_${Date.now()}_${mediaMap.size}`,
          key,
          url,
          type: 'image',
          createdAt: new Date().toISOString()
        });
      }
    }

    // Matches: data-key="my-key" style="background-image: url('assets/my-img.jpg')"
    const bgRegex = /data-key="([^"]+)"[^>]*style="[^"]*background-image:[^"]*url\(['"]?([^'")]+)['"]?\)/g;
    while ((match = bgRegex.exec(content)) !== null) {
        let [_, key, url] = match;
        if (!url.startsWith('/') && !url.startsWith('http')) url = '/' + url;
        if (!mediaMap.has(key)) {
          mediaMap.set(key, {
            id: `sync_bg_${Date.now()}_${mediaMap.size}`,
            key,
            url,
            type: 'image',
            createdAt: new Date().toISOString()
          });
        }
      }
  });

  return Array.from(mediaMap.values());
};

console.log('--- Starting Media Sync ---');
const mediaList = extractMedia();
console.log(`Found ${mediaList.length} unique media items.`);

// Merge with existing if any
let existing = [];
if (fs.existsSync(DB_PATH)) {
    try {
        existing = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    } catch (e) {}
}

const mergedMap = new Map();
// Load existing first
existing.forEach(item => mergedMap.set(item.key, item));
// Sync new ones if key doesn't exist
mediaList.forEach(item => {
    if (!mergedMap.has(item.key)) {
        mergedMap.set(item.key, item);
    }
});

const finalData = Array.from(mergedMap.values());
fs.writeFileSync(DB_PATH, JSON.stringify(finalData, null, 2), 'utf8');
console.log(`Sync complete. ${finalData.length} total items in media.json.`);
