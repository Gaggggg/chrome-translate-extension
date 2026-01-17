// 划词翻译插件 - 内容脚本

let translationPopup = null;
let lastSelection = '';

// 创建翻译结果显示弹窗
function createPopup() {
  const popup = document.createElement('div');
  popup.id = 'translate-popup';
  popup.className = 'translate-popup';
  popup.innerHTML = `
    <div class="translate-header">
      <span class="translate-title">翻译</span>
      <button class="translate-close" id="close-btn">×</button>
    </div>
    <div class="translate-content" id="translate-result">加载中...</div>
  `;
  document.body.appendChild(popup);

  // 关闭按钮事件
  document.getElementById('close-btn').addEventListener('click', hidePopup);

  return popup;
}

// 显示翻译结果弹窗
function showPopup(x, y, translatedText, sourceLang = '', targetLang = '') {
  if (!translationPopup) {
    translationPopup = createPopup();
  }

  const resultDiv = document.getElementById('translate-result');
  const titleDiv = document.querySelector('.translate-title');

  // 更新标题显示语言信息
  const langNames = {
    'zh-CN': '中文',
    'en': '英文',
    'ja': '日文',
    'ko': '韩文'
  };

  if (sourceLang && targetLang) {
    titleDiv.textContent = `${langNames[sourceLang] || sourceLang} → ${langNames[targetLang] || targetLang}`;
  }

  resultDiv.textContent = translatedText;

  // 确保弹窗不超出屏幕
  const popupWidth = 300;
  const popupHeight = 150;

  if (x + popupWidth > window.innerWidth) {
    x = window.innerWidth - popupWidth - 10;
  }
  if (y + popupHeight > window.innerHeight) {
    y = y - popupHeight - 30;
  }

  translationPopup.style.left = x + 'px';
  translationPopup.style.top = (y + 10) + 'px';
  translationPopup.style.display = 'block';
}

// 隐藏弹窗
function hidePopup() {
  if (translationPopup) {
    translationPopup.style.display = 'none';
  }
}

// 调用后台脚本进行翻译
async function translateText(text, sourceLang, targetLang) {
  try {
    const response = await chrome.runtime.sendMessage({
      action: 'translate',
      text: text,
      sourceLang: sourceLang,
      targetLang: targetLang
    });
    return response.translatedText;
  } catch (error) {
    console.error('翻译失败:', error);
    return '翻译失败，请重试';
  }
}

// 检测文本语言（支持多语言检测）
function detectLanguage(text) {
  // 统计各语言字符数量
  let chineseCount = 0;
  let japaneseCount = 0;
  let koreanCount = 0;
  let englishCount = 0;

  // 检测中文字符（包括简体和繁体）
  const chineseRegex = /[\u4e00-\u9fff]/g;
  const chineseMatches = text.match(chineseRegex);
  if (chineseMatches) chineseCount = chineseMatches.length;

  // 检测日文字符（平假名和片假名）
  const japaneseRegex = /[\u3040-\u309f\u30a0-\u30ff]/g;
  const japaneseMatches = text.match(japaneseRegex);
  if (japaneseMatches) japaneseCount = japaneseMatches.length;

  // 检测韩文字符
  const koreanRegex = /[\uac00-\ud7af\u1100-\u11ff]/g;
  const koreanMatches = text.match(koreanRegex);
  if (koreanMatches) koreanCount = koreanMatches.length;

  // 检测英文字符
  const englishRegex = /[a-zA-Z]/g;
  const englishMatches = text.match(englishRegex);
  if (englishMatches) englishCount = englishMatches.length;

  // 根据字符数量判断主要语言
  const maxCount = Math.max(chineseCount, japaneseCount, koreanCount, englishCount);

  if (japaneseCount === maxCount && japaneseCount > 0) {
    return 'ja'; // 日语
  } else if (koreanCount === maxCount && koreanCount > 0) {
    return 'ko'; // 韩语
  } else if (chineseCount === maxCount && chineseCount > 0) {
    return 'zh-CN'; // 中文
  } else {
    return 'en'; // 英文
  }
}

// 处理文本选择事件
async function handleSelection(event) {
  const selection = window.getSelection();
  const selectedText = selection.toString().trim();

  // 如果点击了弹窗，不处理
  if (event.target.closest('#translate-popup')) {
    return;
  }

  // 如果没有选中文本，隐藏弹窗
  if (!selectedText) {
    hidePopup();
    lastSelection = '';
    return;
  }

  // 如果选中的是上次选中的文本，不重新翻译
  if (selectedText === lastSelection) {
    return;
  }

  lastSelection = selectedText;

  // 获取选择区域的位置
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();

  // 检测语言并确定目标语言
  const sourceLang = detectLanguage(selectedText);

  // 根据源语言选择目标语言（默认翻译成中文）
  let targetLang;
  switch (sourceLang) {
    case 'zh-CN':
      targetLang = 'en'; // 中文 → 英文
      break;
    case 'ja':
      targetLang = 'zh-CN'; // 日文 → 中文
      break;
    case 'ko':
      targetLang = 'zh-CN'; // 韩文 → 中文
      break;
    case 'en':
    default:
      targetLang = 'zh-CN'; // 英文 → 中文
      break;
  }

  // 显示加载中
  showPopup(rect.left + window.scrollX, rect.bottom + window.scrollY, '翻译中...', sourceLang, targetLang);

  // 进行翻译
  try {
    const translatedText = await translateText(selectedText, sourceLang, targetLang);
    showPopup(rect.left + window.scrollX, rect.bottom + window.scrollY, translatedText, sourceLang, targetLang);
  } catch (error) {
    showPopup(rect.left + window.scrollX, rect.bottom + window.scrollY, '翻译失败', sourceLang, targetLang);
  }
}

// 监听鼠标抬起事件（选择文本后触发）
document.addEventListener('mouseup', (e) => {
  // 延迟一点确保选择完成
  setTimeout(() => {
    handleSelection(e);
  }, 100);
});

// 点击页面其他地方时隐藏弹窗
document.addEventListener('click', (e) => {
  // 如果点击的是弹窗内部，不处理
  if (e.target.closest('#translate-popup')) {
    return;
  }
  // 延迟检查，等待mouseup事件处理完成
  setTimeout(() => {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    // 如果没有选中文本，隐藏弹窗
    if (!selectedText) {
      hidePopup();
      lastSelection = '';
    }
  }, 150);
});

// 按ESC键关闭弹窗
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hidePopup();
    lastSelection = '';
  }
});
