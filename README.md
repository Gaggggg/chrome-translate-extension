# 划词翻译 Chrome 扩展

> 选中网页上的文本，自动翻译成中文/英文/日文/韩文

![Chrome Web Store](https://img.shields.io/badge/Chrome-Extension-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## 功能特点

- 自动检测文本语言
- 支持中文、英文、日文、韩文互译
- 划词即译，无需点击
- 美观的弹窗界面
- 完全免费，无需API密钥

## 支持的翻译

| 源语言 | 目标语言 |
|--------|----------|
| 中文 | 英文 |
| 英文 | 中文 |
| 日文 | 中文 |
| 韩文 | 中文 |

## 安装方法

### 方式一：加载未打包的扩展（开发模式）

1. 下载或克隆此仓库
2. 打开 Chrome 浏览器，访问 `chrome://extensions/`
3. 打开右上角的「开发者模式」
4. 点击「加载已解压的扩展程序」
5. 选择本项目文件夹

### 方式二：打包安装

1. 在 `chrome://extensions/` 页面点击「打包扩展程序」
2. 选择本项目文件夹
3. 生成的 `.crx` 文件可直接拖入浏览器安装

## 使用方法

1. 在任意网页上用鼠标选中要翻译的文本
2. 翻译结果会自动弹出显示
3. 点击 `×` 或按 `ESC` 键关闭弹窗

## 截图

TODO: 添加使用截图

## 技术栈

- Chrome Extension Manifest V3
- Vanilla JavaScript
- Google Translate API

## 开发

```bash
# 克隆仓库
git clone https://github.com/你的用户名/chrome-translate-extension.git

# 进入目录
cd chrome-translate-extension

# 在Chrome中加载扩展
# 打开 chrome://extensions/ -> 开发者模式 -> 加载已解压的扩展程序
```

## 文件结构

```
chrome-translate-extension/
├── manifest.json      # 扩展配置文件
├── background.js      # 后台脚本，调用翻译API
├── content.js         # 内容脚本，处理划词和显示结果
├── style.css          # 弹窗样式
├── popup.html         # 设置页面
├── icon.png           # 扩展图标
└── README.md          # 说明文档
```

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

[MIT License](LICENSE)

## 免责声明

本扩展使用 Google Translate 的非官方 API，仅供个人学习使用。请勿用于商业用途。

## 致谢

- [Google Translate](https://translate.google.com/) - 翻译服务
