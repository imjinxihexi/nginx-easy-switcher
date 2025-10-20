# Nginx Easy Switcher 配置指南

## 配置项说明

### 1. nginxEasySwitcher.nginxPath

**类型**: `string`  
**默认值**: `"nginx/nginx-1.25.5"`  
**说明**: Nginx 根目录路径（支持相对路径或绝对路径）

- **相对路径**：相对于工作区根目录，如 `"nginx/nginx-1.25.5"`
- **绝对路径**：完整的系统路径，如 `"D:/nginx/nginx-1.25.5"` 或 `"D:\\nginx\\nginx-1.25.5"`

```json
{
  // 相对路径示例
  "nginxEasySwitcher.nginxPath": "nginx/nginx-1.25.5"

  // 绝对路径示例
  "nginxEasySwitcher.nginxPath": "D:/nginx/nginx-1.25.5"
}
```

### 2. nginxEasySwitcher.serversPath

**类型**: `string`  
**默认值**: `"conf/servers"`  
**说明**: Server 配置文件目录路径（相对于 nginx 根目录）

```json
{
  "nginxEasySwitcher.serversPath": "conf/servers"
}
```

### 3. nginxEasySwitcher.nginxExecutable

**类型**: `string`  
**默认值**: `"nginx.exe"`  
**说明**: Nginx 可执行文件名

```json
{
  "nginxEasySwitcher.nginxExecutable": "nginx.exe"
}
```

### 4. nginxEasySwitcher.tempConfigName

**类型**: `string`  
**默认值**: `"temp_nginx.conf"`  
**说明**: 临时配置文件名称

```json
{
  "nginxEasySwitcher.tempConfigName": "temp_nginx.conf"
}
```

## 配置方式

### 方式一：通过命令面板

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入以下命令之一：
   - `Nginx Easy Switcher: 设置nginx根目录路径`
   - `Nginx Easy Switcher: 设置server配置文件目录`
3. 在输入框中输入路径并确认

### 方式二：通过 settings.json

1. 打开工作区设置文件 `.vscode/settings.json`
2. 添加配置项：

```json
{
  "nginxEasySwitcher.nginxPath": "your/nginx/path",
  "nginxEasySwitcher.serversPath": "your/servers/path",
  "nginxEasySwitcher.nginxExecutable": "nginx.exe",
  "nginxEasySwitcher.tempConfigName": "temp_nginx.conf"
}
```

### 方式三：通过 VSCode 设置界面

1. 打开设置（`Ctrl+,`）
2. 搜索 `nginx easy switcher`
3. 在界面中修改配置项

## 配置示例

### 示例 1: 默认配置

```json
{
  "nginxEasySwitcher.nginxPath": "nginx/nginx-1.25.5",
  "nginxEasySwitcher.serversPath": "conf/servers"
}
```

对应的目录结构：

```
工作区根目录/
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

### 示例 2: 自定义路径（绝对路径）

```json
{
  "nginxEasySwitcher.nginxPath": "D:/tools/nginx",
  "nginxEasySwitcher.serversPath": "config/sites"
}
```

对应的目录结构：

```
D:/tools/nginx/           ← 绝对路径，不会与工作区拼接
├── nginx.exe
├── temp_nginx.conf
└── config/
    └── sites/
        ├── site1.conf
        ├── site2.conf
        └── site3.conf
```

### 示例 3: 多项目配置

为不同的项目配置不同的 nginx 路径：

**项目 A**: `.vscode/settings.json`

```json
{
  "nginxEasySwitcher.nginxPath": "nginx-dev",
  "nginxEasySwitcher.serversPath": "conf/servers"
}
```

**项目 B**: `.vscode/settings.json`

```json
{
  "nginxEasySwitcher.nginxPath": "nginx-prod",
  "nginxEasySwitcher.serversPath": "conf/servers"
}
```

## 路径说明

### 相对路径 vs 绝对路径

- **nginxPath**: 相对于工作区根目录

  - 相对路径: `"nginx/nginx-1.25.5"`
  - 绝对路径: `"D:/tools/nginx"`

- **serversPath**: 支持相对路径和绝对路径
  - 相对路径（相对于 nginxPath）: `"conf/servers"`
  - 绝对路径: `"D:/nginx/conf/servers"`
  - 如果 nginxPath 是 `nginx/nginx-1.25.5`，serversPath 是 `conf/servers`，最终路径是 `工作区/nginx/nginx-1.25.5/conf/servers`
  - 如果 nginxPath 是 `D:/nginx`，serversPath 是 `conf/servers`，最终路径是 `D:/nginx/conf/servers`

### 路径分隔符

Windows 系统中，路径分隔符可以使用：

- 正斜杠: `nginx/nginx-1.25.5`（推荐）
- 反斜杠: `nginx\\nginx-1.25.5`（需要转义）

## 配置验证

配置完成后，可以通过以下方式验证：

1. **查看状态栏提示**

   - 鼠标悬停在状态栏的 Nginx 图标上
   - 提示信息会显示当前配置的路径

2. **执行刷新命令**

   - 按 `Ctrl+Shift+P`
   - 执行 `Nginx Easy Switcher: 刷新nginx配置状态`

3. **尝试切换配置**
   - 点击状态栏 Nginx 图标
   - 如果路径配置正确，会显示可用的配置文件列表

## 常见问题

### Q: 修改配置后没有生效？

**A**: 执行以下步骤：

1. 按 `Ctrl+Shift+P`
2. 执行 `Nginx Easy Switcher: 刷新nginx配置状态`
3. 配置会自动重新加载

### Q: 找不到配置文件？

**A**: 检查以下内容：

1. 确认 `nginxPath` 配置正确
2. 确认 `serversPath` 配置正确
3. 确认目录中有 `.conf` 文件
4. 查看状态栏提示中显示的实际路径是否正确

### Q: 如何使用绝对路径？

**A**: 直接在 `nginxPath` 中使用绝对路径：

```json
{
  "nginxEasySwitcher.nginxPath": "D:/nginx"
}
```

### Q: 配置保存在哪里？

**A**: 配置保存在工作区的 `.vscode/settings.json` 文件中，只对当前工作区生效。

如果要全局配置，可以在用户设置中配置，但不推荐（因为不同项目的 nginx 路径通常不同）。

## 配置优先级

配置读取的优先级（从高到低）：

1. 工作区设置（`.vscode/settings.json`）
2. 用户设置
3. 默认值

建议将配置放在工作区设置中，这样可以根据不同项目使用不同的配置。

## 自动配置检测

插件会在以下情况自动重新加载配置：

1. VSCode 设置发生变化时
2. 执行刷新命令时
3. 更新状态栏时

不需要重启 VSCode 或重新加载窗口。
