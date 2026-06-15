let popupWindowId = null;
let isSpawning = false;

chrome.tabs.onCreated.addListener(() => {
  if (isSpawning) return;
  
  chrome.tabs.query({}, (tabs) => {
    // Count all tabs, ignoring the popup tab itself
    const actualTabs = tabs.filter(t => !t.url || !t.url.includes('popup.html'));
    
    // If more than 10 tabs, pop up the snap button
    if (actualTabs.length > 10) {
      openSnapWindow();
    }
  });
});

chrome.windows.onRemoved.addListener((windowId) => {
  if (windowId === popupWindowId) {
    popupWindowId = null;
  }
});

function openSnapWindow() {
  if (isSpawning) return;
  
  if (popupWindowId !== null) {
    // Bring existing popup to front
    chrome.windows.update(popupWindowId, { focused: true });
    return;
  }

  isSpawning = true;
  chrome.windows.create({
    url: 'popup.html',
    type: 'popup',
    width: 280,
    height: 300,
    focused: true
  }, (win) => {
    popupWindowId = win.id;
    // Release lock after a short delay to ensure tabs.onCreated from the popup itself is ignored
    setTimeout(() => { isSpawning = false; }, 500);
  });
}
