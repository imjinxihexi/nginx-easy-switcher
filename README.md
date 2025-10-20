# Nginx Easy Switcher

一个用于在 VS Code 中轻松切换 nginx 配置文件的扩展插件。

## ✨ 核心特性

- 🚀 **一键切换** - 点击状态栏即可快速切换 nginx 配置
- 🔄 **自动重启** - 切换配置后自动停止并重启 nginx 服务
- 📁 **灵活配置** - 支持自定义 nginx 目录和配置文件路径
- 💾 **状态记忆** - 自动记住当前使用的配置
- ⚙️ **简单易用** - 无需手动编辑配置文件

## 🎯 快速开始

### 1. 基本使用

1. **安装插件** → 在 VS Code 中安装此扩展
2. **查看状态栏** → 右下角显示 `$(server) Nginx: 配置名称`
3. **点击状态栏** → 选择要切换的配置文件
4. **自动完成** → 插件自动停止并重启 nginx

### 2. 默认配置

插件默认使用以下路径：

```
Nginx根目录: nginx/nginx-1.25.5（相对于工作区根目录）
Server配置目录: conf/servers（相对于nginx根目录）
```

支持绝对路径和相对路径配置（见下方"配置说明"）。

## 📖 使用说明

### 状态栏显示

插件激活后会在 VSCode 右下角状态栏显示：

- `$(server) Nginx: xtalent` - 显示当前使用的配置
- `$(server) Nginx: 未配置` - 未选择配置时的显示

鼠标悬停可查看详细路径信息。

### 切换配置

#### 方式一：点击状态栏（推荐）

1. 点击右下角的 Nginx 状态栏项
2. 在弹出列表中选择要切换的配置
3. 插件会自动：
   - 创建临时配置文件
   - 停止现有 nginx 进程
   - 使用新配置启动 nginx

#### 方式二：命令面板

1. 按 `Ctrl+Shift+P`（Mac: `Cmd+Shift+P`）
2. 输入 `Nginx Easy Switcher: 显示nginx配置文件`
3. 选择要切换的配置

### 重启当前配置

如果选择的是当前已使用的配置，插件会询问是否重启 nginx。

## ⚙️ 配置说明

### 配置项

插件提供以下配置选项：

| 配置项                              | 默认值               | 说明                                   |
| ----------------------------------- | -------------------- | -------------------------------------- |
| `nginxEasySwitcher.nginxPath`       | `nginx/nginx-1.25.5` | Nginx 根目录（相对于工作区）           |
| `nginxEasySwitcher.serversPath`     | `conf/servers`       | Server 配置目录（相对于 nginx 根目录） |
| `nginxEasySwitcher.nginxExecutable` | `nginx.exe`          | Nginx 可执行文件名                     |
| `nginxEasySwitcher.tempConfigName`  | `temp_nginx.conf`    | 临时配置文件名                         |

### 修改配置的三种方式

#### 方式一：通过命令（推荐）

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入以下命令：
   - `Nginx Easy Switcher: 设置nginx根目录路径`
   - `Nginx Easy Switcher: 设置server配置文件目录`
3. 在输入框中输入路径并确认

#### 方式二：通过设置界面

1. 打开设置（`Ctrl+,`）
2. 搜索 `nginx easy switcher`
3. 修改相应的配置项

#### 方式三：编辑 settings.json

在工作区的 `.vscode/settings.json` 中添加：

```json
{
  "nginxEasySwitcher.nginxPath": "your/nginx/path",
  "nginxEasySwitcher.serversPath": "your/servers/path",
  "nginxEasySwitcher.nginxExecutable": "nginx.exe",
  "nginxEasySwitcher.tempConfigName": "temp_nginx.conf"
}
```

### 配置示例

#### 示例 1：默认配置

```json
{
  "nginxEasySwitcher.nginxPath": "nginx/nginx-1.25.5",
  "nginxEasySwitcher.serversPath": "conf/servers"
}
```

目录结构：

```
工作区/
└── nginx/
    └── nginx-1.25.5/
        ├── nginx.exe
        ├── temp_nginx.conf
        └── conf/
            └── servers/
                ├── vvip.conf
                ├── xtalent.conf
                └── xtalent-two.conf
```

#### 示例 2：自定义路径

```json
{
  "nginxEasySwitcher.nginxPath": "D:/tools/nginx",
  "nginxEasySwitcher.serversPath": "config/sites"
}
```

目录结构：

```
D:/tools/nginx/
├── nginx.exe
└── config/
    └── sites/
        ├── site1.conf
        ├── site2.conf
        └── site3.conf
```

详细配置说明请参考 [CONFIG.md](CONFIG.md)。

## 🔧 工作原理

插件基于 `manage_nginx.bat` 脚本的逻辑实现：

1. **扫描配置** - 扫描指定目录下的所有 `.conf` 文件
2. **创建临时配置** - 根据选择的 server 配置生成临时配置文件
3. **停止服务** - 使用 `taskkill /F /IM nginx.exe` 停止 nginx
4. **启动服务** - 使用 `nginx.exe -c temp_nginx.conf` 启动新配置

临时配置文件格式：

```nginx
#user  nobody;
worker_processes  1;

events {
    worker_connections  1024;
}

http {
    include       conf/mime.types;
    default_type  application/octet-stream;
    server_names_hash_bucket_size 64;

    log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
                      '$status $body_bytes_sent "$http_referer" '
                      '"$http_user_agent" "$http_x_forwarded_for"';

    access_log  logs/access.log  main;

    sendfile        on;
    keepalive_timeout  65;

    # 包含选定的server配置
    include conf/servers/your-config.conf;
}
```

## 📋 命令列表

插件注册了以下命令：

- `nginxEasySwitcher.showConfigs` - 显示 nginx 配置文件列表
- `nginxEasySwitcher.refresh` - 刷新 nginx 配置状态
- `nginxEasySwitcher.setNginxPath` - 设置 nginx 根目录路径
- `nginxEasySwitcher.setServersPath` - 设置 server 配置文件目录

## ❓ 常见问题

### Q: 点击状态栏没有反应？

**A:**

1. 检查配置的目录是否存在且包含 `.conf` 文件
2. 鼠标悬停在状态栏图标上，查看路径是否正确
3. 使用命令修改配置：`Nginx Easy Switcher: 设置nginx根目录路径`

### Q: 切换配置失败？

**A:**

1. 确认 nginx 路径配置正确
2. 确保 VSCode 有足够的权限操作文件和进程
3. 可能需要以管理员权限运行 VSCode
4. 查看 VSCode 输出面板的错误信息

### Q: 修改配置后没有生效？

**A:**

1. 按 `Ctrl+Shift+P`
2. 执行 `Nginx Easy Switcher: 刷新nginx配置状态`
3. 配置会自动重新加载，无需重启 VSCode

### Q: 如何查看当前使用的配置？

**A:**

- 查看状态栏显示
- 或打开 `temp_nginx.conf` 查看 `include` 指令

## ⚠️ 注意事项

1. **Windows 系统** - 目前仅支持 Windows 系统
2. **路径配置** - 支持自定义路径，可通过配置灵活修改
3. **管理员权限** - 某些情况下可能需要管理员权限
4. **配置文件** - 确保 servers 目录下有可用的 `.conf` 文件
5. **自动刷新** - 修改配置后无需重启，插件会自动重新加载

## 📚 相关文档

- [使用说明](USAGE.md) - 详细的使用指南
- [配置文档](CONFIG.md) - 完整的配置说明

## 🔨 开发

### 编译

```bash
npm install
npm run compile
```

### 监听模式

```bash
npm run watch
```

### 打包

```bash
npm run package
```

## 📝 更新日志

### v0.0.1 (当前版本)

- ✨ 初始版本发布
- 🚀 支持状态栏显示当前配置
- 🔄 支持点击状态栏切换配置
- ⚙️ 支持自定义 nginx 路径配置
- 🔧 自动停止并重启 nginx 服务
- 💾 记住当前使用的配置

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**享受便捷的 Nginx 配置切换体验！** 🎉
