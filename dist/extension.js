/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ([
/* 0 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";

var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.activate = activate;
exports.deactivate = deactivate;
/** VSCode扩展主入口文件 */
const vscode = __importStar(__webpack_require__(1));
const statusBarManager_1 = __webpack_require__(2);
let statusBarManager;
/** 扩展激活时调用 */
function activate(context) {
    console.log("Nginx Easy Switcher 插件已激活!");
    // console.log("🚀 Nginx配置切换插件启动中...");
    /** 显示激活提示 */
    // vscode.window.showInformationMessage("🎉 Nginx Easy Switcher 插件已成功激活！");
    /** 创建状态栏管理器 */
    statusBarManager = new statusBarManager_1.StatusBarManager(context);
    statusBarManager.updateStatusBar();
    // console.log("✅ 状态栏管理器创建完成");
    /** 注册显示nginx配置命令 */
    const showConfigsCommand = vscode.commands.registerCommand("nginxEasySwitcher.showConfigs", async () => {
        // console.log("🔧 执行显示nginx配置命令");
        if (statusBarManager) {
            await statusBarManager.showProjectConfigs();
        }
    });
    /** 注册刷新状态栏命令 */
    const refreshCommand = vscode.commands.registerCommand("nginxEasySwitcher.refresh", () => {
        // console.log("🔄 执行刷新命令");
        if (statusBarManager) {
            statusBarManager.updateStatusBar();
            vscode.window.showInformationMessage("Nginx配置状态已刷新");
        }
    });
    /** 监听配置变化 */
    const configWatcher = vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("nginxEasySwitcher")) {
            // console.log("⚙️ 配置发生变化，更新状态栏");
            if (statusBarManager) {
                statusBarManager.updateStatusBar();
            }
        }
    });
    /** 添加到订阅列表 */
    context.subscriptions.push(showConfigsCommand, refreshCommand, configWatcher);
    // console.log("🎯 所有命令和监听器注册完成");
    // console.log("📌 插件完全启动完成！可以在左下角看到Nginx图标");
}
/** 扩展停用时调用 */
function deactivate() {
    // console.log("👋 Nginx Easy Switcher 插件正在停用...");
    if (statusBarManager) {
        statusBarManager.dispose();
        statusBarManager = undefined;
    }
    console.log("✅ 插件已完全停用");
}


/***/ }),
/* 1 */
/***/ ((module) => {

"use strict";
module.exports = require("vscode");

/***/ }),
/* 2 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";

var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.StatusBarManager = void 0;
/** 状态栏管理器，用于在VSCode左下角显示nginx配置文件图标 */
const vscode = __importStar(__webpack_require__(1));
const fs = __importStar(__webpack_require__(3));
const path_1 = __importDefault(__webpack_require__(4));
const nginxConfigManager_1 = __webpack_require__(5);
const nginxConfigUtils_1 = __webpack_require__(6);
const nginxWebviewProvider_1 = __webpack_require__(8);
class StatusBarManager {
    statusBarItem;
    context;
    constructor(context) {
        this.context = context;
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
        this.statusBarItem.text = "$(server-environment) Nginx";
        this.statusBarItem.tooltip = "🔧 点击切换Nginx配置文件";
        this.statusBarItem.command = "nginxEasySwitcher.showConfigs";
        this.statusBarItem.show();
        context.subscriptions.push(this.statusBarItem);
        /** 延迟更新状态栏，避免初始化时的性能开销 */
        setTimeout(() => this.updateStatusBar(), 100);
    }
    /** 更新状态栏显示 */
    updateStatusBar() {
        /** 只在需要时获取项目配置，避免频繁读取 */
        const projects = nginxConfigManager_1.NginxConfigManager.getProjects();
        if (projects.length === 0) {
            this.statusBarItem.text = "$(server-environment) Nginx";
            this.statusBarItem.tooltip = "🔧 点击配置Nginx项目";
        }
        else {
            this.statusBarItem.text = `$(server-environment) Nginx (${projects.length})`;
            this.statusBarItem.tooltip = `📊 已配置 ${projects.length} 个项目\n🔧 点击切换配置文件`;
        }
    }
    /** 显示项目nginx配置信息 */
    async showProjectConfigs() {
        const projects = nginxConfigManager_1.NginxConfigManager.getProjects();
        if (projects.length === 0) {
            const action = await vscode.window.showInformationMessage("🚀 Nginx Easy Switcher\n\n尚未配置任何项目，点击下方按钮开始配置！", { modal: false }, "📂 添加项目");
            if (action === "📂 添加项目") {
                await this.addProject();
            }
            return;
        }
        if (projects.length === 1) {
            /** 单个项目直接显示配置文件 */
            await this.showSingleProjectConfigs(projects[0].path);
        }
        else {
            /** 多个项目显示选择列表 */
            await this.showMultipleProjectsMenu(projects);
        }
    }
    /** 显示单个项目的nginx配置信息 */
    async showSingleProjectConfigs(projectPath) {
        try {
            const nginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(projectPath);
            const configInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(nginxPath);
            if (!configInfo) {
                await this.handleNoNginxConfigs(projectPath, nginxPath);
                return;
            }
            /** 获取当前激活的配置文件 */
            const activeConfigName = (0, nginxConfigUtils_1.getActiveNginxConfig)(nginxPath);
            await this.displayNginxConfigInfo(projectPath, configInfo, activeConfigName);
        }
        catch (error) {
            vscode.window.showErrorMessage(`❌ 获取nginx配置信息失败: ${error}`);
        }
    }
    /** 显示多个项目的选择菜单 */
    async showMultipleProjectsMenu(projects) {
        console.log("🔍 [项目调试] 所有项目:", projects);
        const items = projects.map((project) => {
            const alias = nginxConfigManager_1.NginxConfigManager.getProjectDisplayName(project.name);
            const displayName = alias !== project.name ? `${alias} (${project.name})` : project.name;
            return {
                label: `📁 ${displayName}`,
                description: project.nginxPath || project.path,
                detail: "点击查看此项目的nginx配置",
                project,
            };
        });
        const selected = await vscode.window.showQuickPick(items, {
            placeHolder: "选择要查看nginx配置的项目",
            matchOnDescription: true,
            matchOnDetail: true,
        });
        if (selected && selected.project) {
            await this.showSingleProjectConfigs(selected.project.path);
        }
    }
    /** 显示nginx配置信息 */
    async displayNginxConfigInfo(projectPath, configInfo, activeConfigName) {
        const project = nginxConfigManager_1.NginxConfigManager.getProjects().find((p) => p.path === projectPath);
        if (!project)
            return;
        /** 获取项目别名，用于VSCode标签页标题 */
        const alias = nginxConfigManager_1.NginxConfigManager.getProjectDisplayName(project.name);
        const tabTitle = alias !== project.name ? alias : project.name;
        /** 创建并显示webview */
        const panel = vscode.window.createWebviewPanel("nginxConfigInfo", `🔧 Nginx配置 - ${tabTitle}`, vscode.ViewColumn.One, {
            enableScripts: true,
            enableCommandUris: true,
            retainContextWhenHidden: true,
        });
        /** 使用NginxWebviewProvider生成HTML内容 */
        panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(project, configInfo, activeConfigName);
        /** 处理webview消息 */
        panel.webview.onDidReceiveMessage(async (message) => {
            switch (message.command) {
                case "switchConfig":
                    const nginxRoot = project.nginxRoot || path_1.default.dirname(projectPath);
                    const newActiveConfig = await this.switchToConfig(projectPath, message.configName, nginxRoot);
                    if (newActiveConfig) {
                        /** 切换成功后刷新界面显示 */
                        const nginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(projectPath);
                        const updatedConfigInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(nginxPath);
                        if (updatedConfigInfo) {
                            /** 获取更新后的项目配置 */
                            const projects = nginxConfigManager_1.NginxConfigManager.getProjects();
                            const updatedProject = projects.find((p) => p.path === projectPath);
                            if (updatedProject) {
                                panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(updatedProject, updatedConfigInfo, newActiveConfig);
                            }
                            else {
                                /** 如果找不到项目，回退到原项目对象 */
                                panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(project, updatedConfigInfo, newActiveConfig);
                            }
                            /** 通知前端更新nginx根目录路径 */
                            const currentNginxRoot = nginxConfigManager_1.NginxConfigManager.getProjectNginxRoot(projectPath);
                            panel.webview.postMessage({
                                command: "updateNginxRootPath",
                                nginxRoot: currentNginxRoot,
                            });
                        }
                    }
                    break;
                case "openTerminal":
                    const terminal = vscode.window.createTerminal(`Nginx配置 - ${tabTitle}`);
                    terminal.sendText(`cd "${projectPath}"`);
                    terminal.show();
                    vscode.window.showInformationMessage(`📂 已在终端中打开项目: ${tabTitle}`);
                    break;
                case "refresh":
                    /** 刷新时重新获取配置信息 */
                    const nginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(projectPath);
                    const newConfigInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(nginxPath);
                    const currentActiveConfig = (0, nginxConfigUtils_1.getActiveNginxConfig)(nginxPath);
                    if (newConfigInfo) {
                        /** 获取更新后的项目配置 */
                        const projects = nginxConfigManager_1.NginxConfigManager.getProjects();
                        const updatedProject = projects.find((p) => p.path === projectPath);
                        if (updatedProject) {
                            panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(updatedProject, newConfigInfo, currentActiveConfig);
                        }
                        else {
                            /** 如果找不到项目，回退到原项目对象 */
                            panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(project, newConfigInfo, currentActiveConfig);
                        }
                        /** 通知前端更新nginx根目录路径 */
                        const currentNginxRoot = nginxConfigManager_1.NginxConfigManager.getProjectNginxRoot(projectPath);
                        panel.webview.postMessage({
                            command: "updateNginxRootPath",
                            nginxRoot: currentNginxRoot,
                        });
                    }
                    break;
                case "openConfigDir":
                    const configDir = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(projectPath);
                    vscode.env.openExternal(vscode.Uri.file(configDir));
                    vscode.window.showInformationMessage(`已打开nginx配置目录: ${configDir}`);
                    break;
                case "reconfigureNginxPath":
                    /** 直接调用重新配置nginx路径的方法 */
                    await this.reconfigureNginxPathFromWebview(project, panel);
                    break;
                case "getNginxRootPath":
                    /** 获取nginx工作根目录路径 */
                    const currentNginxRoot = nginxConfigManager_1.NginxConfigManager.getProjectNginxRoot(projectPath);
                    panel.webview.postMessage({
                        command: "updateNginxRootPath",
                        nginxRoot: currentNginxRoot,
                    });
                    break;
            }
        }, undefined, this.context.subscriptions);
    }
    /** 切换到指定配置文件 */
    async switchToConfig(projectPath, configName, nginxRoot) {
        try {
            /** 获取项目配置 */
            const project = nginxConfigManager_1.NginxConfigManager.getProjects().find((p) => p.path === projectPath);
            if (!project) {
                vscode.window.showErrorMessage("❌ 未找到项目配置");
                return null;
            }
            const nginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(projectPath);
            const success = await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: "切换nginx配置中...",
                cancellable: false,
            }, async (progress) => {
                progress.report({ increment: 30, message: "正在切换配置文件..." });
                /** 调用实际的nginx配置切换逻辑（根据项目配置决定是否重启服务） */
                const shouldRestart = project.autoRestart !== false; /** 默认true，除非明确设为false */
                const result = await (0, nginxConfigUtils_1.switchNginxConfig)(nginxPath, configName, nginxRoot, shouldRestart);
                progress.report({ increment: 70, message: "切换完成" });
                return result;
            });
            if (success) {
                /** 保存新的激活配置 */
                await (0, nginxConfigUtils_1.saveActiveNginxConfig)(projectPath, configName);
                vscode.window.showInformationMessage(`✅ 已切换到nginx配置文件: ${configName}`);
                return configName; /** 返回新的激活配置名 */
            }
            else {
                vscode.window.showErrorMessage("❌ nginx配置切换失败");
                return null;
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`❌ 切换配置文件失败: ${error}`);
            return null;
        }
    }
    /** 添加新项目 */
    async addProject() {
        const projectName = await vscode.window.showInputBox({
            prompt: "📝 请输入项目名称",
            placeHolder: "例如: my-awesome-project",
            validateInput: (value) => {
                if (!value || value.trim().length === 0) {
                    return "项目名称不能为空";
                }
                if (value.length > 50) {
                    return "项目名称不能超过50个字符";
                }
                return null;
            },
        });
        if (!projectName)
            return;
        const projectPathUri = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: "📂 选择项目文件夹",
            title: "选择项目所在的文件夹",
        });
        if (!projectPathUri || projectPathUri.length === 0)
            return;
        const projectPath = projectPathUri[0].fsPath;
        /** 询问是否配置自定义nginx配置路径 */
        const nginxPath = await vscode.window.showInputBox({
            prompt: "🔧 配置nginx配置文件目录（可选）",
            placeHolder: "例如: /etc/nginx/conf.d 或留空使用项目目录",
            value: projectPath,
            validateInput: (value) => {
                if (value && value.trim()) {
                    const fs = __webpack_require__(3);
                    if (!fs.existsSync(value.trim())) {
                        return `目录不存在: ${value.trim()}`;
                    }
                }
                return null;
            },
        });
        /** 询问是否配置nginx工作根目录 */
        const nginxRoot = await vscode.window.showInputBox({
            prompt: "🏠 配置nginx工作根目录（可选）",
            placeHolder: "例如: /opt/nginx 或留空自动推测",
            value: path_1.default.dirname(projectPath),
            validateInput: (value) => {
                if (value && value.trim()) {
                    const fs = __webpack_require__(3);
                    if (!fs.existsSync(value.trim())) {
                        return `目录不存在: ${value.trim()}`;
                    }
                }
                return null;
            },
        });
        /** 询问是否自动重启nginx服务 */
        const autoRestart = await vscode.window.showQuickPick([
            {
                label: "是",
                description: "切换配置后自动重启nginx服务",
                value: true,
            },
            {
                label: "否",
                description: "只更新配置文件，不重启服务",
                value: false,
            },
        ], {
            placeHolder: "切换配置后是否自动重启nginx服务？",
        });
        try {
            const newProject = {
                name: projectName,
                path: projectPath,
            };
            if (nginxPath && nginxPath.trim() && nginxPath.trim() !== projectPath) {
                newProject.nginxPath = nginxPath.trim();
            }
            if (nginxRoot &&
                nginxRoot.trim() &&
                nginxRoot.trim() !== path_1.default.dirname(projectPath)) {
                newProject.nginxRoot = nginxRoot.trim();
            }
            if (autoRestart !== undefined) {
                newProject.autoRestart = autoRestart.value;
            }
            await nginxConfigManager_1.NginxConfigManager.addProject(newProject);
            this.updateStatusBar();
            const nginxInfo = (nginxPath && nginxPath.trim() && nginxPath.trim() !== projectPath) ||
                (nginxRoot &&
                    nginxRoot.trim() &&
                    nginxRoot.trim() !== path_1.default.dirname(projectPath)) ||
                (autoRestart !== undefined && !autoRestart.value)
                ? `\n🔧 nginx配置目录: ${nginxPath && nginxPath.trim() !== projectPath
                    ? nginxPath.trim()
                    : "使用项目目录"}` +
                    `\n🏠 nginx工作目录: ${nginxRoot && nginxRoot.trim() !== path_1.default.dirname(projectPath)
                        ? nginxRoot.trim()
                        : "自动推测"}` +
                    `\n🔄 自动重启服务: ${autoRestart !== undefined
                        ? autoRestart.value
                            ? "是"
                            : "否"
                        : "是"}`
                : "";
            vscode.window.showInformationMessage(`✅ 项目 "${projectName}" 添加成功！\n📁 路径: ${projectPath}${nginxInfo}`);
        }
        catch (error) {
            vscode.window.showErrorMessage(`❌ 添加项目失败: ${error}`);
        }
    }
    /** 处理未找到nginx配置文件的情况 */
    async handleNoNginxConfigs(projectPath, nginxPath) {
        const project = nginxConfigManager_1.NginxConfigManager.getProjects().find((p) => p.path === projectPath);
        if (!project)
            return;
        const projectName = nginxConfigManager_1.NginxConfigManager.getProjectDisplayName(project.name);
        /** 检查目录是否存在 */
        const pathExists = fs.existsSync(nginxPath);
        let message = `❌ 项目 "${projectName}" 未找到nginx配置文件\n\n`;
        message += `📁 当前nginx配置目录: ${nginxPath}\n\n`;
        if (!pathExists) {
            message += `❌ 目录不存在\n`;
            message += `💡 请检查路径是否正确，或重新配置nginx配置目录\n`;
        }
        else {
            message += `❌ 目录存在但未找到配置文件\n`;
            message += `💡 请检查目录中是否有 .conf 或 .nginx 文件\n`;
        }
        const actions = [
            "🔧 重新配置nginx路径",
            "📁 查看目录内容",
            "❓ 查看帮助文档",
        ];
        const action = await vscode.window.showErrorMessage(message, { modal: true }, ...actions);
        switch (action) {
            case "🔧 重新配置nginx路径":
                await this.reconfigureNginxPath(project);
                break;
            case "📁 查看目录内容":
                await vscode.env.openExternal(vscode.Uri.file(nginxPath));
                vscode.window.showInformationMessage(`已打开nginx配置目录: ${nginxPath}`);
                break;
            case "❓ 查看帮助文档":
                vscode.env.openExternal(vscode.Uri.parse("https://github.com/LeonX/nginx-easy-switcher#readme"));
                break;
        }
    }
    /** 从webview重新配置nginx路径 */
    async reconfigureNginxPathFromWebview(project, panel) {
        const currentNginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(project.path);
        const currentNginxRoot = nginxConfigManager_1.NginxConfigManager.getProjectNginxRoot(project.path);
        /** 第一步：配置nginx配置文件目录 */
        const newNginxPath = await vscode.window.showInputBox({
            prompt: "🔧 配置nginx配置文件目录",
            value: currentNginxPath,
            placeHolder: "请输入nginx配置文件所在目录的完整路径",
            validateInput: (value) => {
                if (!value || value.trim().length === 0) {
                    return "nginx配置目录路径不能为空";
                }
                if (!fs.existsSync(value.trim())) {
                    return `目录不存在: ${value.trim()}`;
                }
                return null;
            },
        });
        if (!newNginxPath || !newNginxPath.trim())
            return;
        /** 第二步：配置nginx工作根目录 */
        const newNginxRoot = await vscode.window.showInputBox({
            prompt: "🏠 配置nginx工作根目录",
            value: currentNginxRoot,
            placeHolder: "请输入nginx.exe所在目录的完整路径（通常是nginx安装根目录）",
            validateInput: (value) => {
                if (!value || value.trim().length === 0) {
                    return "nginx工作根目录路径不能为空";
                }
                if (!fs.existsSync(value.trim())) {
                    return `目录不存在: ${value.trim()}`;
                }
                return null;
            },
        });
        if (!newNginxRoot || !newNginxRoot.trim())
            return;
        try {
            /** 更新两个路径配置 */
            await nginxConfigManager_1.NginxConfigManager.setProjectNginxPath(project.path, newNginxPath.trim());
            await nginxConfigManager_1.NginxConfigManager.setProjectNginxRoot(project.path, newNginxRoot.trim());
            /** 验证新路径 */
            const configInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(newNginxPath.trim());
            if (configInfo) {
                vscode.window.showInformationMessage(`✅ nginx配置路径已更新!\n📁 配置文件目录: ${newNginxPath.trim()}\n🏠 工作根目录: ${newNginxRoot.trim()}\n📄 找到 ${configInfo.totalConfigs} 个配置文件`);
                /** 重新显示配置信息 */
                const nginxPath = nginxConfigManager_1.NginxConfigManager.getProjectNginxPath(project.path);
                const updatedConfigInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(nginxPath);
                const updatedActiveConfig = (0, nginxConfigUtils_1.getActiveNginxConfig)(nginxPath);
                if (updatedConfigInfo) {
                    /** 获取更新后的项目配置 */
                    const projects = nginxConfigManager_1.NginxConfigManager.getProjects();
                    const updatedProject = projects.find((p) => p.path === project.path);
                    if (updatedProject) {
                        panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(updatedProject, updatedConfigInfo, updatedActiveConfig);
                    }
                    else {
                        /** 如果找不到项目，回退到原项目对象 */
                        panel.webview.html = nginxWebviewProvider_1.NginxWebviewProvider.getWebviewContent(project, updatedConfigInfo, updatedActiveConfig);
                    }
                    /** 通知前端更新nginx根目录路径 */
                    const currentNginxRoot = nginxConfigManager_1.NginxConfigManager.getProjectNginxRoot(project.path);
                    panel.webview.postMessage({
                        command: "updateNginxRootPath",
                        nginxRoot: currentNginxRoot,
                    });
                }
                /** 关闭webview面板 */
                panel.dispose();
            }
            else {
                vscode.window.showWarningMessage(`⚠️ 路径已更新，但仍未找到配置文件。\n请确保目录中包含 .conf 或 .nginx 文件。`);
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`❌ 更新nginx配置路径失败: ${error}`);
        }
    }
    /** 重新配置nginx路径 */
    async reconfigureNginxPath(project) {
        const newNginxPath = await vscode.window.showInputBox({
            prompt: "🔧 重新配置nginx配置文件目录",
            value: project.nginxPath || project.path,
            placeHolder: "请输入nginx配置文件所在目录的完整路径",
            validateInput: (value) => {
                if (!value || value.trim().length === 0) {
                    return "nginx配置目录路径不能为空";
                }
                if (!fs.existsSync(value.trim())) {
                    return `目录不存在: ${value.trim()}`;
                }
                return null;
            },
        });
        if (newNginxPath && newNginxPath.trim()) {
            try {
                await nginxConfigManager_1.NginxConfigManager.setProjectNginxPath(project.path, newNginxPath.trim());
                /** 验证新路径 */
                const configInfo = (0, nginxConfigUtils_1.getNginxConfigInfo)(newNginxPath.trim());
                if (configInfo) {
                    vscode.window.showInformationMessage(`✅ nginx配置路径已更新!\n📁 新路径: ${newNginxPath.trim()}\n📄 找到 ${configInfo.totalConfigs} 个配置文件`);
                }
                else {
                    vscode.window.showWarningMessage(`⚠️ 路径已更新，但仍未找到配置文件。\n请确保目录中包含 .conf 或 .nginx 文件。`);
                }
            }
            catch (error) {
                vscode.window.showErrorMessage(`❌ 更新nginx配置路径失败: ${error}`);
            }
        }
    }
    /** 销毁状态栏 */
    dispose() {
        this.statusBarItem.dispose();
    }
}
exports.StatusBarManager = StatusBarManager;


/***/ }),
/* 3 */
/***/ ((module) => {

"use strict";
module.exports = require("fs");

/***/ }),
/* 4 */
/***/ ((module) => {

"use strict";
module.exports = require("path");

/***/ }),
/* 5 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {

"use strict";

var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.NginxConfigManager = void 0;
/** nginx配置文件管理器，用于管理多个项目的nginx配置 */
const vscode = __importStar(__webpack_require__(1));
const path_1 = __importDefault(__webpack_require__(4));
/** nginx配置管理器 */
class NginxConfigManager {
    static CONFIG_KEY = "nginxEasySwitcher";
    static PROJECTS_KEY = "projects";
    static ALIASES_KEY = "projectAliases";
    /** 获取配置的项目列表 */
    static getProjects() {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = config.get(this.PROJECTS_KEY) || [];
        /** 如果没有配置项目，默认添加当前工作区 */
        if (projects.length === 0 && vscode.workspace.workspaceFolders) {
            const currentWorkspace = vscode.workspace.workspaceFolders[0];
            return [
                {
                    name: currentWorkspace.name,
                    path: currentWorkspace.uri.fsPath,
                },
            ];
        }
        return projects;
    }
    /** 获取项目别名配置 */
    static getAliases() {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        return config.get(this.ALIASES_KEY) || {};
    }
    /** 获取项目的显示名称（优先使用别名） */
    static getProjectDisplayName(projectName) {
        const aliases = this.getAliases();
        return aliases[projectName] || projectName;
    }
    /** 设置项目别名 */
    static async setProjectAlias(projectName, alias) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const aliases = this.getAliases();
        if (alias.trim()) {
            aliases[projectName] = alias.trim();
        }
        else {
            delete aliases[projectName];
        }
        await config.update(this.ALIASES_KEY, aliases, vscode.ConfigurationTarget.Global);
    }
    /** 删除项目别名 */
    static async removeProjectAlias(projectName) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const aliases = this.getAliases();
        delete aliases[projectName];
        await config.update(this.ALIASES_KEY, aliases, vscode.ConfigurationTarget.Global);
    }
    /** 添加项目到配置 */
    static async addProject(project) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        /** 检查项目是否已存在 */
        const exists = projects.some((p) => p.path === project.path);
        if (exists) {
            throw new Error(`项目 ${project.name} 已存在`);
        }
        projects.push(project);
        await config.update(this.PROJECTS_KEY, projects, vscode.ConfigurationTarget.Global);
    }
    /** 移除项目从配置 */
    static async removeProject(projectPath) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        const filteredProjects = projects.filter((p) => p.path !== projectPath);
        await config.update(this.PROJECTS_KEY, filteredProjects, vscode.ConfigurationTarget.Global);
    }
    /** 更新项目配置 */
    static async updateProject(oldPath, newProject) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        const index = projects.findIndex((p) => p.path === oldPath);
        if (index !== -1) {
            projects[index] = newProject;
            await config.update(this.PROJECTS_KEY, projects, vscode.ConfigurationTarget.Global);
        }
    }
    /** 获取项目的nginx配置路径 */
    static getProjectNginxPath(projectPath) {
        const projects = this.getProjects();
        const project = projects.find((p) => p.path === projectPath);
        return project?.nginxPath || projectPath;
    }
    /** 获取项目的nginx工作根目录 */
    static getProjectNginxRoot(projectPath) {
        const projects = this.getProjects();
        const project = projects.find((p) => p.path === projectPath);
        return project?.nginxRoot || path_1.default.dirname(projectPath);
    }
    /** 设置项目的nginx配置路径 */
    static async setProjectNginxPath(projectPath, nginxPath) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        const index = projects.findIndex((p) => p.path === projectPath);
        if (index !== -1) {
            projects[index].nginxPath = nginxPath;
            await config.update(this.PROJECTS_KEY, projects, vscode.ConfigurationTarget.Global);
        }
    }
    /** 设置项目的nginx工作根目录 */
    static async setProjectNginxRoot(projectPath, nginxRoot) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        const index = projects.findIndex((p) => p.path === projectPath);
        if (index !== -1) {
            projects[index].nginxRoot = nginxRoot;
            await config.update(this.PROJECTS_KEY, projects, vscode.ConfigurationTarget.Global);
        }
    }
    /** 设置项目的当前激活配置文件 */
    static async setProjectCurrentConfig(projectPath, currentConfig) {
        const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
        const projects = this.getProjects();
        const index = projects.findIndex((p) => p.path === projectPath);
        if (index !== -1) {
            projects[index].currentConfig = currentConfig;
            await config.update(this.PROJECTS_KEY, projects, vscode.ConfigurationTarget.Global);
        }
    }
}
exports.NginxConfigManager = NginxConfigManager;


/***/ }),
/* 6 */
/***/ (() => {

throw new Error("Module parse failed: 'import' and 'export' may only appear at the top level (505:8)\nFile was processed with these loaders:\n * ./node_modules/ts-loader/index.js\nYou may need an additional loader to handle the result of these loaders.\n|         }\n|         /** 检查路径是否包含nginx配置文件 */\n>         export function hasNginxConfigs(configPath) {\n|             try {\n|                 if (!fs.existsSync(configPath)) {");

/***/ }),
/* 7 */,
/* 8 */
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {

"use strict";

Object.defineProperty(exports, "__esModule", ({ value: true }));
exports.NginxWebviewProvider = void 0;
/** nginx配置文件webview内容提供器 */
const nginxConfigUtils_1 = __webpack_require__(6);
/** nginx webview提供器 */
class NginxWebviewProvider {
    /** 生成webview的HTML内容 */
    static getWebviewContent(project, configInfo, activeConfigName) {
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

            ${totalConfigs === 0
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
                        <div class="overview-value">${this.formatFileSize(totalSize)}</div>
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
                        ${this.getConfigFilesList(project, configInfo, activeConfigName)}
                    </div>
                </div>
            `}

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
    static getConfigFilesList(project, configInfo, activeConfigName) {
        const nginxPath = project.nginxPath || project.path;
        /** 获取实际的配置文件列表 */
        const actualConfigs = (0, nginxConfigUtils_1.getNginxConfigs)(nginxPath);
        /** 根据activeConfigName更新激活状态 */
        const configsWithStatus = actualConfigs.map((config) => ({
            ...config,
            isActive: config.name === activeConfigName,
        }));
        return configsWithStatus
            .map((config) => `<div class="config-item ${config.isActive ? "active" : ""}" onclick="switchConfig('${config.name}')">
            <div class="config-icon">
                ${config.isActive ? "✅" : "📄"}
            </div>
            <div class="config-info">
                <div class="config-name">${config.name}</div>
                <div class="config-size">${this.formatFileSize(config.size)}</div>
            </div>
            <div class="config-status">
                ${config.isActive ? "当前使用" : "点击切换"}
            </div>
        </div>`)
            .join("");
    }
    /** 格式化文件大小 */
    static formatFileSize(bytes) {
        if (bytes === 0)
            return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
    }
    /** 获取webview的CSS样式 */
    static getWebviewStyles() {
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
    static getWebviewScript() {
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
exports.NginxWebviewProvider = NginxWebviewProvider;


/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId].call(module.exports, module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__(0);
/******/ 	module.exports = __webpack_exports__;
/******/ 	
/******/ })()
;
//# sourceMappingURL=extension.js.map