# obsidian-simple-datepicker

一个轻量级的 Obsidian 插件，识别 YYYY-MM-DD 格式的日期，并在日期前显示日历图标，点击图标可弹出日期选择器进行编辑。

![Screenshot](screenshots/show.png)

---

**[English](README.md) | [中文](README_zh.md)**

---

## 功能

- 自动识别笔记中的 YYYY-MM-DD 格式日期
- 在日期文本前显示日历图标
- 点击日历图标弹出日期选择器
- 选择日期后自动替换为 YYYY-MM-DD 格式
- 替换后文本仍可直接编辑
- 支持编辑器视图

## 项目参考

本项目参考了 [datepicker-plugin](https://github.com/joycode-hub/datepicker-plugin) 的实现思路。如需更多高级功能，请参考该仓库。

## 安装与启用

1. 从 [GitHub Releases](https://github.com/LrRui20/obsidian-simple-datepicker/releases) 下载`main.js`, `styles.css`, 和 `manifest.json`文件
2. 在你的仓库`/.obsidian/plugins`目录下创建`obsidian-simple-datepicker`文件夹
3. 将下载的三个文件放入`obsidian-simple-datepicker`文件夹中
4. 在设置 → 社区插件中启用插件

## 自行开发

```bash
# 安装依赖
npm install

# 构建
npm run build
```

## 许可

MIT License - 详见 LICENSE.md
