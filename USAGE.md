# Nginx Easy Switcher 使用说明

## 功能介绍

这是一个 VSCode 插件，可以快速切换 Nginx 配置文件并自动重启 Nginx 服务。

## 功能特性

- ✅ 在状态栏显示当前 Nginx 配置
- ✅ 点击状态栏快速切换配置
- ✅ 自动扫描 `conf/servers/` 目录下的配置文件
- ✅ 自动创建临时配置文件
- ✅ 自动停止并重启 Nginx 服务
- ✅ 支持重启当前配置

## 配置

### 快速配置

插件提供了灵活的配置选项，可以根据项目需求自定义路径。

#### 默认配置

插件使用以下默认配置：

- **Nginx 根目录**: `nginx/nginx-1.25.5`（相对于工作区根目录）
- **Server 配置目录**: `conf/servers`（相对于 nginx 根目录）
- **Nginx 可执行文件**: `nginx.exe`
- **临时配置文件**: `temp_nginx.conf`

#### 修改配置的三种方式

**方式一：通过命令**（推荐）

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入命令：
   - `Nginx Easy Switcher: 设置nginx根目录路径`
   - `Nginx Easy Switcher: 设置server配置文件目录`
3. 在输入框中输入路径并确认

**方式二：通过设置界面**

1. 打开设置（`Ctrl+,`）
2. 搜索 `nginx easy switcher`
3. 在界面中修改配置项

**方式三：通过 settings.json**

在 `.vscode/settings.json` 中添加：

```json
{
  "nginxEasySwitcher.nginxPath": "nginx/nginx-1.25.5",
  "nginxEasySwitcher.serversPath": "conf/servers",
  "nginxEasySwitcher.nginxExecutable": "nginx.exe",
  "nginxEasySwitcher.tempConfigName": "temp_nginx.conf"
}
```

详细的配置说明请参考 [CONFIG.md](CONFIG.md)。

## 使用方法

### 1. 状态栏显示

插件激活后，会在 VSCode 右下角状态栏显示：

- `$(server) Nginx: 配置名称` - 显示当前活动配置
- `$(server) Nginx: 未配置` - 未选择配置时的显示

### 2. 切换配置

有两种方式切换配置：

#### 方式一：点击状态栏

1. 点击右下角的 Nginx 状态栏项
2. 在弹出的快速选择列表中选择要切换的配置
3. 插件会自动停止当前 Nginx 并使用新配置启动

#### 方式二：命令面板

1. 按 `Ctrl+Shift+P`（Mac: `Cmd+Shift+P`）打开命令面板
2. 输入 "显示 nginx 配置文件" 或 "Nginx Easy Switcher: 显示 nginx 配置文件"
3. 选择要切换的配置

### 3. 刷新状态

如果手动修改了配置文件，可以刷新状态栏显示：

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入 "刷新 nginx 配置状态"
3. 执行命令

## 工作原理

插件基于原有的 `manage_nginx.bat` 脚本的逻辑实现：

1. **扫描配置**：扫描 `nginx/nginx-1.25.5/conf/servers/` 目录下所有 `.conf` 文件
2. **创建临时配置**：根据选择的 server 配置创建 `temp_nginx.conf`
3. **停止服务**：使用 `taskkill /F /IM nginx.exe` 停止现有 Nginx 进程
4. **启动服务**：使用 `nginx.exe -c temp_nginx.conf` 启动新配置

## 配置文件结构

```
nginx/
└── nginx-1.25.5/
    ├── conf/
    │   ├── nginx.conf (原始配置)
    │   ├── nginx-simplified.conf (简化配置)
    │   └── servers/
    │       ├── vvip.conf
    │       ├── xtalent.conf
    │       └── xtalent-two.conf
    ├── temp_nginx.conf (临时配置，自动生成)
    └── nginx.exe
```

## 临时配置文件格式

插件会自动生成如下格式的临时配置文件：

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

## 注意事项

1. **Windows 系统**：此插件目前仅支持 Windows 系统
2. **路径配置**：插件支持自定义路径，可以通过配置修改（详见[配置](#配置)部分）
3. **管理员权限**：某些情况下可能需要以管理员权限运行 VSCode
4. **配置文件**：确保配置的 servers 目录下有可用的 `.conf` 文件
5. **配置刷新**：修改配置后无需重启 VSCode，插件会自动重新加载

## 常见问题

### Q: 点击状态栏没有反应？

A:

1. 检查配置的目录是否存在且包含 `.conf` 文件
2. 鼠标悬停在状态栏图标上，查看配置的路径是否正确
3. 如果路径不正确，使用命令修改配置：`Nginx Easy Switcher: 设置nginx根目录路径`

### Q: 切换配置失败？

A:

1. 检查 Nginx 路径是否正确
2. 确认 VSCode 有足够的权限操作文件和进程
3. 查看 VSCode 输出面板的错误信息

### Q: 如何查看当前使用的配置？

A: 查看状态栏显示，或打开 `temp_nginx.conf` 文件查看 `include` 指令。

## 开发和调试

### 编译插件

```bash
npm run compile
# 或
yarn compile
```

### 监听模式

```bash
npm run watch
# 或
yarn watch
```

### 打包发布

```bash
npm run package
# 或
yarn package
```

## 命令列表

- `nginxEasySwitcher.showConfigs` - 显示 nginx 配置文件
- `nginxEasySwitcher.refresh` - 刷新 nginx 配置状态
- `nginxEasySwitcher.setNginxPath` - 设置 nginx 根目录路径
- `nginxEasySwitcher.setServersPath` - 设置 server 配置文件目录

## 许可证

MIT
