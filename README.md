# obsidian-simple-datepicker

A lightweight Obsidian plugin that recognizes dates in YYYY-MM-DD format and provides a calendar icon before the date. Clicking the icon opens a date picker for editing.

![Screenshot](screenshots/show.png)

---

**[English](README.md) | [中文](README_zh.md)**

---

## Features

- Automatically recognize dates in YYYY-MM-DD format in your notes
- Show a calendar icon before the date text
- Click the calendar icon to open a date picker
- Replace the text with selected date in YYYY-MM-DD format after selection
- Text remains editable after replacement
- Works in editor view

## Reference

This project is inspired by [datepicker-plugin](https://github.com/joycode-hub/datepicker-plugin). For more advanced features, please refer to that repository.

## Installation & Activation

1. Download `main.js`, `styles.css`, and `manifest.json` from [GitHub Releases](https://github.com/LrRui20/obsidian-simple-datepicker/releases)
2. Create a folder `obsidian-simple-datepicker` in your vault's `/.obsidian/plugins/` directory
3. Place the downloaded three files into the folder
4. Enable the plugin in Settings → Community plugins

## Development

```bash
# Install dependencies
npm install

# Build
npm run build
```

## License

MIT License - see LICENSE.md for details.
