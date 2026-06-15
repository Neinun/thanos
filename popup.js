document.addEventListener('DOMContentLoaded', () => {
  const snapBtn = document.getElementById('snap-btn');

  snapBtn.addEventListener('click', () => {
    // Query all tabs across all windows
    chrome.tabs.query({}, (tabs) => {
      if (!tabs || tabs.length === 0) return;

      // Filter out the popup's own tab if it's running in a standalone window
      const targetTabs = tabs.filter(t => !t.url || !t.url.includes('popup.html'));
      if (targetTabs.length === 0) return;

      // Calculate 50% of the tabs (rounding up so it always snaps at least 1 if > 0)
      const numToClose = Math.ceil(targetTabs.length / 2);

      // Fisher-Yates shuffle to randomize the tabs
      for (let i = targetTabs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [targetTabs[i], targetTabs[j]] = [targetTabs[j], targetTabs[i]];
      }

      // Slice the first half of the randomized array to get tabs to close
      const tabIdsToClose = targetTabs.slice(0, numToClose).map(tab => tab.id);

      // Close the selected tabs
      chrome.tabs.remove(tabIdsToClose, () => {
        // Change button text briefly before closing popup
        snapBtn.textContent = "Snapped!";
        snapBtn.style.backgroundColor = "#555";
        
        setTimeout(() => {
          window.close();
        }, 800);
      });
    });
  });
});
