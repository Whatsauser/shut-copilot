const box = document.getElementById('feature-toggle');
chrome.storage.sync.get({ enabled: false }, ({ enabled }) => box.checked = enabled);
box.addEventListener('change', () => chrome.storage.sync.set({ enabled: box.checked }));