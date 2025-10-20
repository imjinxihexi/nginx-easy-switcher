/** nginx配置文件webview内容提供器 */
import { TNginxProjectConfig, getNginxConfigs } from "./nginxConfigUtils";

/** nginx配置信息类型 */
export type TNginxConfigInfo = {
  totalConfigs: number;
  totalSize: number;
  lastModified?: Date;
};

/** nginx webview提供器 */
export class NginxWebviewProvider {
  /** 生成webview的HTML内容 */
  static getWebviewContent(
    project: TNginxProjectConfig,
    configInfo: TNginxConfigInfo,
    activeConfigName?: string
  ): string {
    const { name, path, nginxPath } = project;
    const { totalConfigs, totalSize } = configInfo;

    const displayTitle = name;
    const configPath = nginxPath || path;

    return `<!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Nginx配置 - ${displayTitle}</title>
        <style>
            ${this.getWebviewStyles()}
        </style>
    </head>
    <body>
        <div class="container">
            <!-- Header -->
            <div class="header">
                <div class="project-info">
                    <div class="project-title">
                        📂 ${displayTitle}
                    </div>
                    <div class="project-path">
                        <div class="path-item">
                            <span class="path-label">📁 配置文件目录:</span>
                            <span class="path-value">${configPath}</span>
                        </div>
                        <div class="path-item">
                            <span class="path-label">🏠 工作根目录:</span>
                            <span class="path-value" id="nginxRootPath">加载中...</span>
                        </div>
                    </div>
                </div>
                <button class="refresh-btn" onclick="refresh()">
                    🔄 刷新数据
                </button>
            </div>

            ${
              totalConfigs === 0
                ? `
                <!-- Empty State -->
                <div class="empty-state">
                    <div class="empty-icon">⚙️</div>
                    <h3 class="empty-title">未找到nginx配置文件</h3>
                    <p class="empty-description">在配置目录中未发现任何 .conf 或 .nginx 文件</p>
                    <p class="empty-description">请确保nginx配置目录路径正确，或添加相应的配置文件</p>
                </div>
            `
                : `
                <!-- Config Overview -->
                <div class="config-overview">
                    <div class="overview-card">
                        <div class="overview-label">📄 配置文件数量</div>
                        <div class="overview-value">${totalConfigs}</div>
                    </div>
                    <div class="overview-card">
                        <div class="overview-label">💾 总大小</div>
                        <div class="overview-value">${this.formatFileSize(
                          totalSize
                        )}</div>
                    </div>
                </div>

                <!-- Config Files -->
                <div class="configs-section">
                    <div class="configs-header">
                        <div class="configs-title">
                            <span style="opacity: 0.6;">🔧</span>
                            可用配置文件
                        </div>
                        <div class="configs-count">${totalConfigs} 个文件</div>
                    </div>
                    <div class="configs-grid" id="configsGrid">
                        ${this.getConfigFilesList(
                          project,
                          configInfo,
                          activeConfigName
                        )}
                    </div>
                </div>
            `
            }

            <!-- Actions -->
            <div class="actions">
                <button class="action-btn" onclick="openTerminal()">
                    🔧 打开终端
                </button>
                <button class="action-btn secondary" onclick="openConfigDir()">
                    📁 打开配置目录
                </button>
                <button class="action-btn primary" onclick="reconfigureNginxPath()">
                    ⚙️ 重新配置路径
                </button>
            </div>
        </div>

        <script>
            ${this.getWebviewScript()}
        </script>
    </body>
    </html>`;
  }

  /** 获取配置文件列表HTML */
  private static getConfigFilesList(
    project: TNginxProjectConfig,
    configInfo: TNginxConfigInfo,
    activeConfigName?: string
  ): string {
    const nginxPath = project.nginxPath || project.path;

    /** 获取实际的配置文件列表 */
    const actualConfigs = getNginxConfigs(nginxPath);

    /** 根据activeConfigName更新激活状态 */
    const configsWithStatus = actualConfigs.map((config) => ({
      ...config,
      isActive: config.name === activeConfigName,
    }));

    return configsWithStatus
      .map(
        (config) =>
          `<div class="config-item ${
            config.isActive ? "active" : ""
          }" onclick="switchConfig('${config.name}')">
            <div class="config-icon">
                ${config.isActive ? "✅" : "📄"}
            </div>
            <div class="config-info">
                <div class="config-name">${config.name}</div>
                <div class="config-size">${this.formatFileSize(
                  config.size
                )}</div>
            </div>
            <div class="config-status">
                ${config.isActive ? "当前使用" : "点击切换"}
            </div>
        </div>`
      )
      .join("");
  }

  /** 格式化文件大小 */
  private static formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 B";

    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  }

  /** 获取webview的CSS样式 */
  private static getWebviewStyles(): string {
    return `
            * {
                box-sizing: border-box;
            }

            :root {
                /* 亮色主题 */
                --bg-gradient-start: #f8fafc;
                --bg-gradient-mid: #f1f5f9;
                --bg-gradient-end: #e2e8f0;
                --text-primary: #1e293b;
                --text-secondary: #64748b;
                --text-tertiary: #475569;
                --surface-primary: rgba(255, 255, 255, 0.95);
                --surface-secondary: rgba(255, 255, 255, 0.9);
                --surface-tertiary: rgba(248, 250, 252, 0.8);
                --border-primary: rgba(226, 232, 240, 0.8);
                --border-secondary: rgba(203, 213, 225, 0.5);
                --border-hover: rgba(59, 130, 246, 0.4);
                --shadow-light: rgba(71, 85, 105, 0.08);
                --shadow-medium: rgba(71, 85, 105, 0.12);
                --shadow-heavy: rgba(71, 85, 105, 0.16);
                --accent-blue: #3b82f6;
                --accent-blue-dark: #2563eb;
                --accent-green: #10b981;
                --accent-orange: #f59e0b;
            }

            .theme-dark {
                /* 暗色主题 */
                --bg-gradient-start: #0f172a;
                --bg-gradient-mid: #1e293b;
                --bg-gradient-end: #334155;
                --text-primary: #f1f5f9;
                --text-secondary: #cbd5e1;
                --text-tertiary: #94a3b8;
                --surface-primary: rgba(30, 41, 59, 0.95);
                --surface-secondary: rgba(51, 65, 85, 0.9);
                --surface-tertiary: rgba(15, 23, 42, 0.8);
                --border-primary: rgba(71, 85, 105, 0.6);
                --border-secondary: rgba(100, 116, 139, 0.4);
                --border-hover: rgba(59, 130, 246, 0.6);
                --shadow-light: rgba(0, 0, 0, 0.2);
                --shadow-medium: rgba(0, 0, 0, 0.3);
                --shadow-heavy: rgba(0, 0, 0, 0.4);
                --accent-blue: #60a5fa;
                --accent-blue-dark: #3b82f6;
                --accent-green: #34d399;
                --accent-orange: #fbbf24;
            }

            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', sans-serif;
                margin: 0;
                padding: 0;
                background: linear-gradient(135deg,
                    var(--bg-gradient-start) 0%,
                    var(--bg-gradient-mid) 50%,
                    var(--bg-gradient-end) 100%);
                color: var(--text-primary);
                line-height: 1.6;
                min-height: 100vh;
                position: relative;
                transition: background 0.3s ease, color 0.3s ease;
            }

            body::before {
                content: '';
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background:
                    radial-gradient(circle at 20% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(168, 85, 247, 0.03) 0%, transparent 50%),
                    radial-gradient(circle at 40% 40%, rgba(34, 197, 94, 0.02) 0%, transparent 50%);
                pointer-events: none;
                z-index: 0;
                transition: opacity 0.3s ease;
            }

            .container {
                max-width: 100%;
                margin: 0 auto;
                padding: 40px 32px;
                position: relative;
                z-index: 1;
                background: transparent;
            }

            /* Header Section */
            .header {
                background: var(--surface-primary);
                backdrop-filter: blur(12px);
                border: 1px solid var(--border-primary);
                border-radius: 16px;
                padding: 28px 32px;
                margin-bottom: 32px;
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                box-shadow:
                    0 4px 20px var(--shadow-light),
                    0 1px 3px var(--shadow-medium);
                position: relative;
                overflow: hidden;
            }

            .project-info {
                flex: 1;
                min-width: 0;
            }

            .project-title {
                font-size: 22px;
                font-weight: 700;
                margin: 0 0 8px 0;
                color: var(--text-primary);
                display: flex;
                align-items: center;
                gap: 10px;
                letter-spacing: -0.01em;
            }

            .project-path {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .path-item {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .path-label {
                font-size: 12px;
                color: var(--text-tertiary);
                font-weight: 600;
                min-width: 100px;
            }

            .path-value {
                font-size: 13px;
                color: var(--text-secondary);
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
                background: var(--surface-tertiary);
                padding: 4px 8px;
                border-radius: 6px;
                border: 1px solid var(--border-secondary);
                flex: 1;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .refresh-btn {
                background: var(--surface-secondary);
                color: var(--text-tertiary);
                border: 1px solid var(--border-primary);
                padding: 10px 20px;
                border-radius: 10px;
                cursor: pointer;
                font-size: 13px;
                font-weight: 500;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                display: flex;
                align-items: center;
                gap: 8px;
                backdrop-filter: blur(4px);
            }

            .refresh-btn:hover {
                background: var(--surface-primary);
                border-color: var(--border-hover);
                color: var(--text-primary);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px var(--shadow-light);
            }

            /* Config Overview */
            .config-overview {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 40px;
            }

            .overview-card {
                background: var(--surface-secondary);
                backdrop-filter: blur(8px);
                border: 1px solid var(--border-primary);
                border-radius: 14px;
                padding: 24px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            }

            .overview-card:hover {
                border-color: var(--border-hover);
                transform: translateY(-2px);
                box-shadow:
                    0 8px 30px var(--shadow-medium),
                    0 2px 8px var(--shadow-heavy);
            }

            .overview-label {
                font-size: 12px;
                font-weight: 600;
                color: var(--text-secondary);
                text-transform: uppercase;
                letter-spacing: 0.08em;
                margin-bottom: 12px;
                display: flex;
                align-items: center;
                gap: 8px;
                opacity: 0.9;
            }

            .overview-value {
                font-size: 20px;
                font-weight: 700;
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
                color: var(--text-primary);
                letter-spacing: -0.02em;
            }

            /* Configs Section */
            .configs-section {
                margin-bottom: 40px;
            }

            .configs-header {
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-bottom: 12px;
                border-bottom: 1px solid var(--border-secondary);
            }

            .configs-title {
                font-size: 15px;
                font-weight: 600;
                color: var(--text-tertiary);
                display: flex;
                align-items: center;
                gap: 8px;
                letter-spacing: -0.01em;
            }

            .configs-count {
                font-size: 12px;
                background: linear-gradient(135deg,
                    var(--accent-green) 0%,
                    var(--accent-green) 100%);
                color: #ffffff;
                padding: 4px 12px;
                border-radius: 12px;
                font-weight: 600;
                box-shadow: 0 2px 8px rgba(16, 185, 129, 0.2);
            }

            .configs-grid {
                display: grid;
                gap: 12px;
            }

            .config-item {
                background: var(--surface-tertiary);
                backdrop-filter: blur(4px);
                border: 1px solid var(--border-secondary);
                border-radius: 10px;
                padding: 16px 20px;
                display: flex;
                align-items: center;
                gap: 16px;
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
                cursor: pointer;
            }

            .config-item::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(135deg,
                    rgba(255, 255, 255, 0.02) 0%,
                    transparent 100%);
                pointer-events: none;
            }

            .config-item:hover {
                border-color: var(--border-hover);
                background: var(--surface-secondary);
                transform: translateY(-1px) scale(1.02);
                box-shadow:
                    0 6px 20px var(--shadow-light),
                    0 2px 6px var(--shadow-medium);
            }

            .config-item.active {
                border-color: var(--accent-green);
                background: linear-gradient(135deg,
                    rgba(16, 185, 129, 0.05) 0%,
                    var(--surface-tertiary) 100%);
            }

            .config-icon {
                font-size: 20px;
                flex-shrink: 0;
            }

            .config-info {
                flex: 1;
                min-width: 0;
            }

            .config-name {
                font-size: 14px;
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 4px;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .config-size {
                font-size: 12px;
                color: var(--text-secondary);
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
            }

            .config-status {
                font-size: 12px;
                padding: 4px 8px;
                border-radius: 6px;
                font-weight: 500;
                flex-shrink: 0;
            }

            .config-item:not(.active) .config-status {
                color: var(--text-tertiary);
                background: var(--surface-secondary);
            }

            .config-item.active .config-status {
                color: var(--accent-green);
                background: rgba(16, 185, 129, 0.1);
            }

            /* Actions */
            .actions {
                display: flex;
                gap: 16px;
                padding-top: 32px;
                border-top: 1px solid var(--border-secondary);
            }

            .action-btn {
                background: var(--surface-secondary);
                color: var(--text-tertiary);
                border: 1px solid var(--border-primary);
                padding: 10px 20px;
                border-radius: 10px;
                cursor: pointer;
                font-size: 13px;
                font-weight: 500;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                display: flex;
                align-items: center;
                gap: 8px;
                backdrop-filter: blur(4px);
            }

            .action-btn:hover {
                background: var(--surface-primary);
                border-color: var(--border-hover);
                color: var(--text-primary);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px var(--shadow-light);
            }

            .action-btn.secondary {
                background: transparent;
                border: 1px dashed var(--border-primary);
            }

            .action-btn.secondary:hover {
                background: var(--surface-tertiary);
                border-style: solid;
            }

            .action-btn.primary {
                background: linear-gradient(135deg,
                    var(--accent-blue) 0%,
                    var(--accent-blue-dark) 100%);
                color: #ffffff;
                box-shadow:
                    0 4px 12px rgba(59, 130, 246, 0.25),
                    0 1px 3px rgba(59, 130, 246, 0.4);
            }

            .action-btn.primary:hover {
                background: linear-gradient(135deg,
                    var(--accent-blue-dark) 0%,
                    #1d4ed8 100%);
                transform: translateY(-1px);
                box-shadow:
                    0 6px 20px rgba(59, 130, 246, 0.3),
                    0 2px 6px rgba(59, 130, 246, 0.5);
            }

            /* Empty State */
            .empty-state {
                text-align: center;
                padding: 60px 32px;
                color: var(--text-secondary);
                background: var(--surface-secondary);
                backdrop-filter: blur(8px);
                border: 1px solid var(--border-primary);
                border-radius: 16px;
                margin-bottom: 32px;
                position: relative;
                overflow: hidden;
            }

            .empty-icon {
                font-size: 56px;
                margin-bottom: 20px;
                opacity: 0.6;
            }

            .empty-title {
                font-size: 18px;
                font-weight: 600;
                margin: 0 0 12px 0;
                color: var(--text-primary);
                letter-spacing: -0.01em;
            }

            .empty-description {
                font-size: 15px;
                margin: 0 0 8px 0;
                line-height: 1.6;
                opacity: 0.9;
            }

            /* Responsive */
            @media (max-width: 640px) {
                .container {
                    padding: 24px 20px;
                }

                .header {
                    flex-direction: column;
                    gap: 20px;
                    align-items: stretch;
                    padding: 24px;
                }

                .project-path {
                    gap: 12px;
                }

                .path-label {
                    min-width: 80px;
                    font-size: 11px;
                }

                .path-value {
                    font-size: 12px;
                    padding: 3px 6px;
                }

                .config-overview {
                    grid-template-columns: 1fr;
                    gap: 16px;
                }

                .actions {
                    flex-direction: column;
                    gap: 12px;
                }
            }
        `;
  }

  /** 获取webview的JavaScript代码 */
  private static getWebviewScript(): string {
    return `
            const vscode = acquireVsCodeApi();

            // 检测VSCode主题并应用相应的样式
            function detectAndApplyTheme() {
                const tempDiv = document.createElement('div');
                tempDiv.style.cssText = 'position: absolute; visibility: hidden; background: var(--vscode-editor-background);';
                document.body.appendChild(tempDiv);

                const bgColor = window.getComputedStyle(tempDiv).backgroundColor;
                document.body.removeChild(tempDiv);

                const rgb = bgColor.match(/\\d+/g);
                if (rgb) {
                    const [r, g, b] = rgb.map(Number);
                    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

                    if (brightness < 128) {
                        document.body.classList.add('theme-dark');
                    } else {
                        document.body.classList.remove('theme-dark');
                    }
                }
            }

            detectAndApplyTheme();

            const observer = new MutationObserver(detectAndApplyTheme);
            observer.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['style', 'class']
            });

            function switchConfig(configName) {
                vscode.postMessage({
                    command: 'switchConfig',
                    configName: configName
                });
            }

            function openTerminal() {
                vscode.postMessage({
                    command: 'openTerminal'
                });
            }

            function openConfigDir() {
                vscode.postMessage({
                    command: 'openConfigDir'
                });
            }

            function refresh() {
                vscode.postMessage({
                    command: 'refresh'
                });
                // 刷新时也更新nginx根目录路径
                updateNginxRootPath();
            }

            function reconfigureNginxPath() {
                vscode.postMessage({
                    command: 'reconfigureNginxPath'
                });
            }

            function updateNginxRootPath() {
                vscode.postMessage({
                    command: 'getNginxRootPath'
                });
            }

            // 页面加载完成后获取nginx根目录路径
            document.addEventListener('DOMContentLoaded', function() {
                updateNginxRootPath();
            });

            // 处理来自扩展的消息
            window.addEventListener('message', function(event) {
                const message = event.data;
                switch (message.command) {
                    case 'updateNginxRootPath':
                        const nginxRootElement = document.getElementById('nginxRootPath');
                        if (nginxRootElement) {
                            nginxRootElement.textContent = message.nginxRoot;
                        }
                        break;
                }
            });
        `;
  }
}
