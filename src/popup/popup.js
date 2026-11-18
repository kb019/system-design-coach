document.querySelector('#open').addEventListener('click', async () => {
  const button = document.querySelector('#open');
  button.disabled = true;
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.id || !/^(https?:|file:)/.test(tab.url || ''))
      throw new Error('Open a regular web page to use Checkpointer.');
    await chrome.scripting.executeScript({
      target: {tabId: tab.id},
      files: [
        'src/content/anchors.js',
        'src/content/cat.js',
        'src/content/styles.js',
        'src/content/content.js'
      ]
    });
    await chrome.tabs.sendMessage(tab.id, {type: 'checkpoint-open'});
    window.close();
  } catch (error) {
    document.querySelector('#error').textContent =
      'Cannot open here. Chrome internal pages and the Web Store are restricted. For local files, enable “Allow access to file URLs”.';
    button.disabled = false;
  }
});
