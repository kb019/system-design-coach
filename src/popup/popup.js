document.querySelector('#open').addEventListener('click', async () => {
  const button = document.querySelector('#open');
  button.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id || !/^(https?:|file:)/.test(tab.url || ''))
      throw new Error('Open a regular web page to use Checkpointer.');
    const result = await chrome.runtime.sendMessage({
      type: 'checkpoint-show-panel',
      tabId: tab.id
    });
    if (result?.error) throw new Error(result.error);
    window.close();
  } catch (error) {
    document.querySelector('#error').textContent =
      'Cannot open here. Chrome internal pages and the Web Store are restricted. For local files, enable “Allow access to file URLs”.';
    button.disabled = false;
  }
});
