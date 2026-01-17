// 划词翻译插件 - 后台脚本

// 监听来自content script的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'translate') {
    translateText(request.text, request.sourceLang, request.targetLang)
      .then(translatedText => {
        sendResponse({ translatedText: translatedText });
      })
      .catch(error => {
        sendResponse({ translatedText: '翻译失败: ' + error.message });
      });
    return true; // 保持消息通道开启
  }
});

// 调用Google翻译API
async function translateText(text, sourceLang, targetLang) {
  try {
    // 使用Google翻译的公开API
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('网络请求失败');
    }

    const data = await response.json();

    // 解析翻译结果
    let translatedText = '';
    if (data && data[0]) {
      for (let i = 0; i < data[0].length; i++) {
        if (data[0][i] && data[0][i][0]) {
          translatedText += data[0][i][0];
        }
      }
    }

    return translatedText || text;
  } catch (error) {
    console.error('翻译API调用失败:', error);
    return '翻译失败，请检查网络连接';
  }
}

// 插件安装时
chrome.runtime.onInstalled.addListener(() => {
  console.log('划词翻译插件已安装');
});
