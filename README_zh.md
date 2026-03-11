# obsidian-simple-datepicker

一个轻量级的 Obsidian 插件，识别 YYYY-MM-DD 格式的日期，并在日期前显示日历图标，点击图标可弹出日期选择器进行编辑。

本项目采用 MIT 协议开源，详见 LICENSE.md。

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

1. 克隆或下载本仓库
2. 在 Obsidian 中：设置 → 社区插件 → 启用「开发者模式」
3. 点击「加载未打包插件」，选择本插件所在目录
4. 启用插件即可使用

## 自行开发

```bash
# 安装依赖
npm install

# 构建
npm run build
```

## 截图

![Screenshot](screenshots/show.png)

## 许可

MIT License - 详见 LICENSE.md
