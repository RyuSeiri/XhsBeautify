# 资源说明 / Assets

此项目目前不包含自定义扩展图标。

Chrome 在没有图标时会显示默认的拼图图标。如需自定义图标，请：

1. 准备 `icon.png`（建议尺寸：128×128 px，内容：小红书风格图标）
2. 将文件放至此目录 (`assets/icon.png`)
3. 在 `src/manifest.ts` 中取消注释 `icons` 和 `action.default_icon` 相关字段

---

# Assets note

No custom extension icon is included. Chrome will show the default puzzle-piece icon.

To add a custom icon, place `icon.png` (128×128 px recommended) in this folder and
uncomment the `icons` / `action.default_icon` fields in `src/manifest.ts`.
