# Codex DreamSkin for Magpie

在 Magpie 内定制 Codex 桌面端皮肤、浏览 DreamSkin 社区主题市场并联网下载主题。当前本机集成为 Windows。

## 安装

在 Magpie 中通过 GitHub 安装：

```sh
magpie plugin add github:htt050715/codex-dreamskin-magpie
```

也可以从 [Releases](https://github.com/htt050715/codex-dreamskin-magpie/releases) 下载源码 ZIP，解压到长期保留的文件夹，再运行 `magpie plugin add "完整的插件目录路径"`。安装后，在 Magpie 侧栏打开 **Codex DreamSkin**。

插件宿主使用 Magpie 自带的运行环境加载编辑器，不需要预先安装 Node.js。Windows x64 首次应用、导入主题或启用 Codex 皮肤时，插件会自动从 `nodejs.org` 下载固定版本的 Node.js 22.23.1 到插件自身目录，不修改系统 PATH，不需要管理员权限。下载需要联网并可能耗时几分钟。

Magpie 插件宿主重启后，已打开的编辑器会自动重新连接并保留未保存的外观修改。编辑器连接与 Codex 换肤引擎分别运行，编辑器短暂断线不会移除已应用的皮肤。

### 运行时安装

新电脑推荐从 [Releases](https://github.com/htt050715/codex-dreamskin-magpie/releases) 下载 `codex-dreamskin-1.1.4-windows-x64.zip`。这个离线包包含签名的 `node.exe` 和 Node.js 许可证，无需再次下载 Node.js。解压后用 `magpie plugin add "完整的插件目录路径"` 安装。

GitHub 安装和普通源码包会在首次使用时自动下载运行时。也可以在插件目录手动预先准备（使用 Windows 自带 PowerShell 即可）：

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\ensure-node.ps1
```

安装过程校验固定 SHA-256、Authenticode 签名、发布者和版本号，通过后才启用运行时。下载失败不会使用未验证文件；网络受限时请使用 Windows 离线包。自动准备目前仅支持 Windows x64。

### PowerShell 权限

插件为每次启动的 PowerShell 进程指定 `RemoteSigned`。安装和使用均无需管理员权限，也无需更改用户或系统的执行策略。

如果是从浏览器下载 ZIP 后解压，Windows 可能保留下载来源标记。确认包来源可信后，在 PowerShell 中切换到插件目录（包含 `package.json`），再执行以下命令。命令只解除这个插件目录内 `.ps1` 文件的下载标记。

```powershell
Get-ChildItem -LiteralPath .\scripts,.\vendor\dreamskin\scripts -Recurse -File -Filter '*.ps1' | Unblock-File
```

重新打开插件。仍有策略错误时，用 `Get-ExecutionPolicy -List` 查看各作用域。如果 `MachinePolicy` 或 `UserPolicy` 强制 `AllSigned` 或禁止脚本，请由设备管理员通过组织允许的途径提供签名脚本或调整策略。

## 使用

- **外观定制**中上传背景图片，调整颜色、透明度、模糊和背景构图，保存到当前主题。预览用于查看编辑效果。点击启用按钮运行 DreamSkin 的 Codex 换肤引擎，界面显示实际启动结果。
- **主题市场**直接读取 DreamSkin 官方在线市场，支持搜索、排序、预览与下载。下载完成后在**本地主题**中应用。
- **本地主题**支持切换已保存主题、导入 DreamSkin ZIP，以及将当前外观另存为主题。

主题与外观偏好使用 DreamSkin 的 `%LOCALAPPDATA%\CodexDreamSkin` 目录。下载使用官方 `api.dreamskin.cc`，核对元数据声明的字节数和 SHA-256，再交给随插件附带的上游主题包、图片和 Safe CSS 校验逻辑导入。

在 Codex 中启用皮肤需要注册的 `OpenAI.Codex` Windows Store 包。如果 Codex 已打开且本机调试接口不可用，插件会询问是否重启。确认前请保存工作，重启可能中断正在运行的 Codex 任务。启用成功以启动器的渲染校验为准。部分 Store 版本受 WindowsApps 权限或调试接口限制，遇到这些版本时插件会显示具体原因。运行中的 DreamSkin 注入器会读取已保存的外观偏好。

## 独立运行与检查

```sh
npm start
npm run check
npm test
```

`npm start` 输出本机编辑器地址，可用浏览器打开。插件本身无需构建或下载 npm 依赖。

## 来源与许可

- [Codex Dream Skin 源码](https://github.com/Fei-Away/Codex-Dream-Skin)
- [DreamSkin 主题市场](https://dreamskin.cc/gallery)
- [DreamSkin Studio](https://dreamskin.cc/studio)

插件使用 MIT 许可。附带的上游代码与素材保留其许可证。市场主题遵循各自声明的许可证。
