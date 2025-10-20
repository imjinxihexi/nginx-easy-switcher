/** webview内容提供器，负责生成Git标签信息的HTML界面 */
import { TTagInfo } from "./gitTagUtils";

export class WebviewProvider {
  /** 生成webview的HTML内容 */
  static getWebviewContent(tagInfo: TTagInfo, projectUrl?: string): string {
    const {
      projectName,
      formattedTags,
      latestVersion,
      nextVersion,
      hasMore,
      projectPath,
    } = tagInfo;

    /** webview内容显示项目真实名称 */
    const displayTitle = projectName;

    /** 默认显示前10个标签 */
    const defaultDisplayCount = 10;
    const shouldShowExpand = formattedTags.length > defaultDisplayCount;
    const displayTags = formattedTags.slice(0, defaultDisplayCount);

    const tagItems = displayTags
      .map(
        (tag, index) =>
          `<div class="tag-item" data-index="${index}">
            <span class="tag-number">${index + 1}</span>
            <span class="tag-version">${tag}</span>
          </div>`
      )
      .join("");

    const allTagItems = formattedTags
      .map(
        (tag, index) =>
          `<div class="tag-item" data-index="${index}">
            <span class="tag-number">${index + 1}</span>
            <span class="tag-version">${tag}</span>
          </div>`
      )
      .join("");

    /** 根据是否配置了URL显示不同的按钮 */
    const renderHeaderButton = () => {
      const version = formattedTags.length > 0 ? nextVersion : "1.0.0";

      if (projectUrl) {
        return `
          <button class="copy-btn" onclick="copyVersionAndOpen('${version}', '${projectUrl}')">
              🚀 复制打包版本【 ${nextVersion} 】并跳转构建地址
          </button>
        `;
      } else {
        return `
          <button class="copy-btn" onclick="copyVersion('${version}')">
              📋 复制打包版本【 ${version} 】
          </button>
        `;
      }
    };

    return `<!DOCTYPE html>
    <html lang="zh-CN">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Git Tags - ${displayTitle}</title>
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
                    <div class="project-path">${projectPath}</div>
                </div>
                ${renderHeaderButton()}
            </div>

            ${
              formattedTags.length === 0
                ? `
                <!-- Empty State -->
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <h3 class="empty-title">未找到任何标签</h3>
                    <p class="empty-description">该项目还没有Git标签，建议使用初始版本 <strong>1.0.0</strong></p>
                </div>
            `
                : `
                <!-- Version Cards -->
                <div class="version-grid">
                    <div class="version-card current-version">
                        <div class="version-label">🔖 当前最新</div>
                        <div class="version-value">${latestVersion}</div>
                    </div>
                    <div class="version-card">
                        <div class="version-label">🚀 建议版本</div>
                        <div class="version-value">${nextVersion}</div>
                    </div>
                </div>

                <!-- Tags Section -->
                <div class="tags-section">
                    <div class="tags-header">
                        <div class="tags-title">
                            <span style="opacity: 0.6;">🏷️</span>
                            历史标签
                        </div>
                        <div class="tags-count">${formattedTags.length} 个</div>
                    </div>
                    <div class="tags-grid" id="tagsGrid">
                        ${tagItems}
                    </div>
                    ${
                      shouldShowExpand
                        ? `
                        <div class="expand-btn">
                            <button class="expand-toggle" onclick="toggleExpand()">
                                <span id="expandText">展开查看全部</span>
                                <span id="expandIcon">▼</span>
                            </button>
                        </div>
                    `
                        : ""
                    }
                </div>
            `
            }

            <!-- Actions -->
            <div class="actions">
                <button class="action-btn" onclick="openTerminal()">
                    🔧 打开终端
                </button>
                <button class="action-btn" onclick="refresh()">
                    🔄 刷新数据
                </button>
            </div>
        </div>

        <script>
            ${this.getWebviewScript(tagItems, allTagItems)}
        </script>
    </body>
    </html>`;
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
                --accent-purple: #7c3aed;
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
                --accent-purple: #a78bfa;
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

            .theme-dark body::before {
                background: 
                    radial-gradient(circle at 20% 80%, rgba(96, 165, 250, 0.08) 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, rgba(167, 139, 250, 0.05) 0%, transparent 50%),
                    radial-gradient(circle at 40% 40%, rgba(52, 211, 153, 0.03) 0%, transparent 50%);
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
                transition: all 0.3s ease;
            }

            .header::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                height: 1px;
                background: linear-gradient(90deg, 
                    transparent 0%, 
                    var(--border-hover) 50%, 
                    transparent 100%);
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
                transition: color 0.3s ease;
            }

            .project-path {
                font-size: 13px;
                color: var(--text-secondary);
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
                background: var(--surface-tertiary);
                padding: 6px 12px;
                border-radius: 8px;
                display: inline-block;
                max-width: 100%;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                border: 1px solid var(--border-secondary);
                transition: all 0.3s ease;
            }

            .copy-btn {
                background: linear-gradient(135deg, 
                    var(--accent-blue) 0%, 
                    var(--accent-blue-dark) 100%);
                color: #ffffff;
                border: none;
                padding: 14px 24px;
                border-radius: 12px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 600;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                display: flex;
                align-items: center;
                gap: 8px;
                white-space: nowrap;
                box-shadow: 
                    0 4px 12px rgba(59, 130, 246, 0.25),
                    0 1px 3px rgba(59, 130, 246, 0.4);
                position: relative;
                overflow: hidden;
            }

            .copy-btn::before {
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                transition: left 0.5s;
            }

            .copy-btn:hover::before {
                left: 100%;
            }

            .copy-btn:hover {
                transform: translateY(-2px);
                box-shadow: 
                    0 8px 25px rgba(59, 130, 246, 0.3),
                    0 3px 8px rgba(59, 130, 246, 0.5);
            }

            .copy-btn:active {
                transform: translateY(-1px);
            }

            /* Version Cards */
            .version-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-bottom: 40px;
            }

            .version-card {
                background: var(--surface-secondary);
                backdrop-filter: blur(8px);
                border: 1px solid var(--border-primary);
                border-radius: 14px;
                padding: 24px;
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                overflow: hidden;
            }

            .version-card::before {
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

            .theme-dark .version-card::before {
                background: linear-gradient(135deg, 
                    rgba(255, 255, 255, 0.05) 0%,
                    transparent 100%);
            }

            .version-card:hover {
                border-color: var(--border-hover);
                transform: translateY(-2px);
                box-shadow: 
                    0 8px 30px var(--shadow-medium),
                    0 2px 8px var(--shadow-heavy);
            }

            .version-label {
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
                transition: color 0.3s ease;
            }

            .version-value {
                font-size: 20px;
                font-weight: 700;
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
                color: var(--text-primary);
                letter-spacing: -0.02em;
                transition: color 0.3s ease;
            }

            .version-card.current-version {
                border-color: var(--accent-purple);
                background: var(--surface-secondary);
                box-shadow: 
                    0 4px 20px rgba(124, 58, 237, 0.1);
            }

            .version-card.current-version .version-value {
                color: var(--accent-purple);
                opacity: 0.9;
            }

            /* Tags Section */
            .tags-section {
                margin-bottom: 40px;
            }

            .tags-header {
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding-bottom: 12px;
                border-bottom: 1px solid var(--border-secondary);
                transition: border-color 0.3s ease;
            }

            .tags-title {
                font-size: 15px;
                font-weight: 600;
                color: var(--text-tertiary);
                display: flex;
                align-items: center;
                gap: 8px;
                letter-spacing: -0.01em;
                transition: color 0.3s ease;
            }

            .tags-count {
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

            .tags-grid {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
                gap: 12px;
                padding: 6px;
            }

            .tags-grid.expanded {
                max-height: 420px;
                overflow-y: auto;
            }

            .tags-grid::-webkit-scrollbar {
                width: 8px;
            }

            .tags-grid::-webkit-scrollbar-track {
                background: var(--border-secondary);
                border-radius: 4px;
            }

            .tags-grid::-webkit-scrollbar-thumb {
                background: var(--text-tertiary);
                border-radius: 4px;
                border: 2px solid transparent;
                background-clip: content-box;
            }

            .tags-grid::-webkit-scrollbar-thumb:hover {
                background: var(--text-secondary);
                background-clip: content-box;
            }

            .tag-item {
                background: var(--surface-tertiary);
                backdrop-filter: blur(4px);
                border: 1px solid var(--border-secondary);
                border-radius: 10px;
                padding: 12px 14px;
                display: flex;
                align-items: center;
                gap: 8px;
                transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
                position: relative;
                min-height: 44px;
                overflow: hidden;
            }

            .tag-item::before {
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

            .theme-dark .tag-item::before {
                background: linear-gradient(135deg, 
                    rgba(255, 255, 255, 0.03) 0%,
                    transparent 100%);
            }

            .tag-item:hover {
                border-color: var(--border-hover);
                background: var(--surface-secondary);
                transform: translateY(-1px) scale(1.02);
                box-shadow: 
                    0 6px 20px var(--shadow-light),
                    0 2px 6px var(--shadow-medium);
            }

            .tag-number {
                font-size: 10px;
                background: linear-gradient(135deg, 
                    var(--accent-orange) 0%, 
                    var(--accent-orange) 100%);
                color: #ffffff;
                padding: 3px 6px;
                border-radius: 6px;
                min-width: 22px;
                text-align: center;
                flex-shrink: 0;
                font-weight: 600;
                box-shadow: 0 1px 3px rgba(245, 158, 11, 0.25);
            }

            .tag-version {
                font-family: 'SF Mono', Monaco, 'Cascadia Code', 'JetBrains Mono', monospace;
                font-size: 12px;
                font-weight: 600;
                color: var(--text-primary);
                flex: 1;
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                letter-spacing: -0.01em;
                transition: color 0.3s ease;
            }

            .expand-btn {
                margin-top: 16px;
                text-align: center;
            }

            .expand-toggle {
                background: var(--surface-secondary);
                color: var(--text-tertiary);
                border: 1px solid var(--border-primary);
                padding: 8px 20px;
                border-radius: 10px;
                cursor: pointer;
                font-size: 13px;
                font-weight: 500;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                display: inline-flex;
                align-items: center;
                gap: 6px;
                backdrop-filter: blur(4px);
            }

            .expand-toggle:hover {
                background: var(--surface-primary);
                border-color: var(--border-hover);
                color: var(--text-primary);
                transform: translateY(-1px);
                box-shadow: 0 4px 12px var(--shadow-light);
            }

            /* Actions */
            .actions {
                display: flex;
                gap: 16px;
                padding-top: 32px;
                border-top: 1px solid var(--border-secondary);
                transition: border-color 0.3s ease;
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
                transition: all 0.3s ease;
            }

            .empty-state::before {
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

            .theme-dark .empty-state::before {
                background: linear-gradient(135deg, 
                    rgba(255, 255, 255, 0.05) 0%,
                    transparent 100%);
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
                transition: color 0.3s ease;
            }

            .empty-description {
                font-size: 15px;
                margin: 0;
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
                
                .version-grid {
                    grid-template-columns: 1fr;
                    gap: 16px;
                }
                
                .tags-grid {
                    grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
                    gap: 10px;
                }
                
                .actions {
                    flex-direction: column;
                    gap: 12px;
                }
            }
        `;
  }

  /** 获取webview的JavaScript代码 */
  private static getWebviewScript(
    defaultTags: string,
    allTags: string
  ): string {
    return `
            const vscode = acquireVsCodeApi();
            let isExpanded = false;
            
            const defaultTags = \`${defaultTags}\`;
            const allTags = \`${allTags}\`;

            // 检测VSCode主题并应用相应的样式
            function detectAndApplyTheme() {
                // 通过检测VSCode编辑器背景色来判断主题
                const tempDiv = document.createElement('div');
                tempDiv.style.cssText = 'position: absolute; visibility: hidden; background: var(--vscode-editor-background);';
                document.body.appendChild(tempDiv);
                
                const bgColor = window.getComputedStyle(tempDiv).backgroundColor;
                document.body.removeChild(tempDiv);
                
                // 解析RGB值
                const rgb = bgColor.match(/\\d+/g);
                if (rgb) {
                    const [r, g, b] = rgb.map(Number);
                    // 计算亮度 (使用相对亮度公式)
                    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
                    
                    // 如果亮度小于128，认为是暗色主题
                    if (brightness < 128) {
                        document.body.classList.add('theme-dark');
                    } else {
                        document.body.classList.remove('theme-dark');
                    }
                }
            }

            // 页面加载时检测主题
            detectAndApplyTheme();
            
            // 监听主题变化（如果VSCode主题发生变化）
            const observer = new MutationObserver(detectAndApplyTheme);
            observer.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['style', 'class']
            });

            function copyVersion(version) {
                vscode.postMessage({
                    command: 'copyVersion',
                    version: version
                });
            }

            function copyVersionAndOpen(version, url) {
                vscode.postMessage({
                    command: 'copyVersionAndOpen',
                    version: version,
                    url: url
                });
            }

            function openTerminal() {
                vscode.postMessage({
                    command: 'openTerminal'
                });
            }

            function refresh() {
                vscode.postMessage({
                    command: 'refresh'
                });
            }

            function toggleExpand() {
                const tagsGrid = document.getElementById('tagsGrid');
                const expandText = document.getElementById('expandText');
                const expandIcon = document.getElementById('expandIcon');
                
                isExpanded = !isExpanded;
                
                if (isExpanded) {
                    tagsGrid.innerHTML = allTags;
                    tagsGrid.classList.add('expanded');
                    expandText.textContent = '收起显示';
                    expandIcon.textContent = '▲';
                } else {
                    tagsGrid.innerHTML = defaultTags;
                    tagsGrid.classList.remove('expanded');
                    expandText.textContent = '展开查看全部';
                    expandIcon.textContent = '▼';
                }
            }
        `;
  }
}
