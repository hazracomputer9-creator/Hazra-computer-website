// dynamic-loader.js
async function loadDynamicMedia() {
  try {
    const response = await fetch('/api/media');
    if (!response.ok) return;

    const data = await response.json();
    const mediaMap = data.map || {}; // { "hero-bg": { url: "/uploads/...", type: "image", ... } }

    const elements = document.querySelectorAll('[data-key]');
    elements.forEach(el => {
      const key = el.getAttribute('data-key');
      const media = mediaMap[key];
      if (media) {
        if (el.tagName.toLowerCase() === 'img') {
          el.src = media.url;
        } else if (el.tagName.toLowerCase() === 'video' || el.tagName.toLowerCase() === 'source') {
          el.src = media.url;
          if (el.tagName.toLowerCase() === 'source') {
              el.parentElement.load();
          }
        } else {
          // background-image Support
          el.style.backgroundImage = `url(${media.url})`;
          el.style.backgroundSize = 'cover';
          el.style.backgroundPosition = 'center';
        }
      }
    });
  } catch (err) {
    console.error("Error loading dynamic media:", err);
  }
}

// Support for checking on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadDynamicMedia);
} else {
    loadDynamicMedia();
}

