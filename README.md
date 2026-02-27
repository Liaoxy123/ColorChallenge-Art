# ColorChallenge — 色彩敏感度挑战

一款专为艺术生设计的网页小游戏。在 5×5 极其相似的色块中找出那个“与众不同”的颜色！随着正确率提升，难度逐渐增加。实时记录得分与用时，并提供色彩差异可视化说明，助你训练敏锐的色彩感知力。

## 🚀 部署到 Vercel

本项目基于 Vite + React 开发，可以非常简单地部署到 Vercel：

1. **上传到 GitHub**:
   - 在 GitHub 上创建一个新仓库。
   - 在本地运行以下命令（确保你已经安装了 Git）：
     ```bash
     git init
     git add .
     git commit -m "Initial commit"
     git branch -M main
     git remote add origin <你的仓库地址>
     git push -u origin main
     ```

2. **连接到 Vercel**:
   - 登录 [Vercel](https://vercel.com/)。
   - 点击 **"Add New..."** -> **"Project"**。
   - 导入你刚刚创建的 GitHub 仓库。
   - Vercel 会自动识别 Vite 项目。保持默认配置（Build Command: `npm run build`, Output Directory: `dist`）。
   - 点击 **"Deploy"**。

## 🛠️ 技术栈

- **React 19**
- **Vite**
- **Tailwind CSS 4**
- **Motion** (动画)
- **Lucide React** (图标)
- **Canvas Confetti** (特效)

## 🎨 游戏特色

- **动态难度**: 随着关卡提升，色彩差异（Lightness Delta）会从 15% 逐渐降低至 1.5%。
- **实时分析**: 游戏过程中会显示当前的色彩参数（Hue, Saturation）和亮度差异。
- **响应式布局**: 完美适配手机和电脑屏幕。
- **双语支持**: 界面支持中英文双语。

---

由 AI Studio 生成。
