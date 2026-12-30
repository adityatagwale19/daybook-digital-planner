// Clicking the toolbar icon opens Daybook in a new tab.
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('index.html#/today') });
});
