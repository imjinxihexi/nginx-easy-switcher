/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ([
/* 0 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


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
/** 状态栏管理器实例 */
let statusBarManager;
/** 扩展激活时调用 */
function activate(context) {
    console.log("Nginx Easy Switcher 插件已激活!");
    /** 创建状态栏管理器 */
    statusBarManager = new statusBarManager_1.StatusBarManager();
    console.log("✅ 状态栏管理器创建完成");
    /** 注册显示nginx配置命令 */
    const showConfigsCommand = vscode.commands.registerCommand("nginxEasySwitcher.showConfigs", async () => {
        if (statusBarManager) {
            await statusBarManager.showProjectConfigs();
        }
    });
    /** 注册刷新状态栏命令 */
    const refreshCommand = vscode.commands.registerCommand("nginxEasySwitcher.refresh", () => {
        if (statusBarManager) {
            statusBarManager.updateStatusBar();
            vscode.window.showInformationMessage("Nginx配置状态已刷新");
        }
    });
    /** 注册设置nginx路径命令 */
    const setNginxPathCommand = vscode.commands.registerCommand("nginxEasySwitcher.setNginxPath", async () => {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        const currentPath = config.get("nginxPath", "nginx/nginx-1.25.5");
        const input = await vscode.window.showInputBox({
            prompt: "输入nginx根目录路径（相对于工作区根目录）",
            value: currentPath,
            placeHolder: "例如: nginx/nginx-1.25.5",
            validateInput: (value) => {
                if (!value) {
                    return "路径不能为空";
                }
                return undefined;
            },
        });
        if (input) {
            await config.update("nginxPath", input, vscode.ConfigurationTarget.Workspace);
            vscode.window.showInformationMessage(`Nginx路径已更新为: ${input}`);
            if (statusBarManager) {
                statusBarManager.updateStatusBar();
            }
        }
    });
    /** 注册设置servers路径命令 */
    const setServersPathCommand = vscode.commands.registerCommand("nginxEasySwitcher.setServersPath", async () => {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        const currentPath = config.get("serversPath", "conf/servers");
        const input = await vscode.window.showInputBox({
            prompt: "输入server配置文件目录路径（相对于nginx根目录）",
            value: currentPath,
            placeHolder: "例如: conf/servers",
            validateInput: (value) => {
                if (!value) {
                    return "路径不能为空";
                }
                return undefined;
            },
        });
        if (input) {
            await config.update("serversPath", input, vscode.ConfigurationTarget.Workspace);
            vscode.window.showInformationMessage(`Server配置目录已更新为: ${input}`);
            if (statusBarManager) {
                statusBarManager.updateStatusBar();
            }
        }
    });
    /** 监听配置变化 */
    const configWatcher = vscode.workspace.onDidChangeConfiguration((event) => {
        if (event.affectsConfiguration("nginxEasySwitcher")) {
            if (statusBarManager) {
                statusBarManager.updateStatusBar();
            }
        }
    });
    /** 添加到订阅列表 */
    context.subscriptions.push(showConfigsCommand, refreshCommand, setNginxPathCommand, setServersPathCommand, configWatcher, statusBarManager);
    console.log("📌 插件完全启动完成！可以在右下角看到Nginx图标");
}
/** 扩展停用时调用 */
function deactivate() {
    console.log("👋 Nginx Easy Switcher 插件正在停用...");
    if (statusBarManager) {
        statusBarManager.dispose();
        statusBarManager = undefined;
    }
    console.log("✅ 插件已完全停用");
}


/***/ }),
/* 1 */
/***/ ((module) => {

module.exports = require("vscode");

/***/ }),
/* 2 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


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
exports.StatusBarManager = void 0;
/** 状态栏管理器，处理VSCode状态栏显示和交互 */
const vscode = __importStar(__webpack_require__(1));
const nginxManager_1 = __webpack_require__(5);
/** 状态栏管理器类 */
class StatusBarManager {
    statusBarItem;
    nginxManager;
    constructor() {
        /** 创建状态栏项，显示在右侧 */
        this.statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        /** 初始化nginx管理器 */
        this.nginxManager = new nginxManager_1.NginxManager();
        /** 设置状态栏点击命令 */
        this.statusBarItem.command = "nginxEasySwitcher.showConfigs";
        /** 初始化状态栏显示 */
        this.updateStatusBar();
        this.statusBarItem.show();
    }
    /** 更新状态栏显示 */
    updateStatusBar() {
        /** 重新加载配置 */
        this.nginxManager.reloadConfig();
        const currentConfig = this.nginxManager.getCurrentConfig();
        const pathInfo = this.nginxManager.getPathInfo();
        if (currentConfig) {
            this.statusBarItem.text = `$(server) Nginx: ${currentConfig}`;
            this.statusBarItem.tooltip = `当前Nginx配置: ${currentConfig}\n点击切换配置\n\nNginx路径: ${pathInfo.nginxPath}\nServers路径: ${pathInfo.serversPath}`;
        }
        else {
            this.statusBarItem.text = "$(server) Nginx: 未配置";
            this.statusBarItem.tooltip = `点击选择Nginx配置\n\nNginx路径: ${pathInfo.nginxPath}\nServers路径: ${pathInfo.serversPath}`;
        }
    }
    /** 显示配置选择列表 */
    async showProjectConfigs() {
        try {
            /** 扫描可用配置 */
            const configs = await this.nginxManager.scanServerConfigs();
            if (configs.length === 0) {
                vscode.window.showWarningMessage("未找到任何nginx server配置文件");
                return;
            }
            /** 获取当前配置 */
            const currentConfig = this.nginxManager.getCurrentConfig();
            /** 创建快速选择项 */
            const quickPickItems = configs.map((config) => ({
                label: config.name,
                description: config.name === currentConfig ? "$(check) 当前配置" : "",
                detail: config.filePath,
                config: config,
            }));
            /** 显示选择列表 */
            const selected = await vscode.window.showQuickPick(quickPickItems, {
                placeHolder: "选择要切换的nginx配置文件",
                title: "Nginx配置切换",
            });
            if (selected) {
                /** 如果选择的是当前配置，询问是否重启 */
                if (selected.config.name === currentConfig) {
                    const restart = await vscode.window.showWarningMessage("已经是当前配置，是否重启nginx?", "重启", "取消");
                    if (restart === "重启") {
                        await this.nginxManager.switchConfig(selected.config.name);
                        this.updateStatusBar();
                    }
                }
                else {
                    /** 切换到新配置 */
                    const success = await this.nginxManager.switchConfig(selected.config.name);
                    if (success) {
                        this.updateStatusBar();
                    }
                }
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`显示配置列表失败: ${error}`);
        }
    }
    /** 释放资源 */
    dispose() {
        this.statusBarItem.dispose();
    }
}
exports.StatusBarManager = StatusBarManager;


/***/ }),
/* 3 */
/***/ ((module) => {

module.exports = require("fs");

/***/ }),
/* 4 */
/***/ ((module) => {

module.exports = require("path");

/***/ }),
/* 5 */
/***/ (function(__unused_webpack_module, exports, __webpack_require__) {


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
exports.NginxManager = void 0;
/** Nginx管理工具类，处理配置扫描、切换和重启 */
const vscode = __importStar(__webpack_require__(1));
const path = __importStar(__webpack_require__(4));
const fs = __importStar(__webpack_require__(3));
const child_process_1 = __webpack_require__(7);
const util_1 = __webpack_require__(6);
const execAsync = (0, util_1.promisify)(child_process_1.exec);
/** Nginx管理器类 */
class NginxManager {
    nginxPath;
    serversPath;
    nginxExecutable;
    tempConfigName;
    currentConfig;
    constructor() {
        this.nginxPath = this.getNginxPath();
        this.serversPath = this.getServersPath();
        this.nginxExecutable = this.getNginxExecutable();
        this.tempConfigName = this.getTempConfigName();
        this.currentConfig = this.loadCurrentConfig();
    }
    /** 获取nginx根目录路径 */
    getNginxPath() {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        const configPath = config.get("nginxPath", "nginx/nginx-1.25.5");
        /** 如果是绝对路径，直接使用 */
        if (path.isAbsolute(configPath)) {
            return configPath;
        }
        /** 如果是相对路径，相对于工作区根目录 */
        const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || "";
        return path.join(workspaceRoot, configPath);
    }
    /** 获取servers配置目录路径 */
    getServersPath() {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        const configPath = config.get("serversPath", "conf/servers");
        /** 如果是绝对路径，直接使用 */
        if (path.isAbsolute(configPath)) {
            return configPath;
        }
        /** 如果是相对路径，相对于nginx根目录 */
        return path.join(this.nginxPath, configPath);
    }
    /** 获取nginx可执行文件名 */
    getNginxExecutable() {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        return config.get("nginxExecutable", "nginx.exe");
    }
    /** 获取临时配置文件名 */
    getTempConfigName() {
        const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
        return config.get("tempConfigName", "temp_nginx.conf");
    }
    /** 重新加载配置 */
    reloadConfig() {
        this.nginxPath = this.getNginxPath();
        this.serversPath = this.getServersPath();
        this.nginxExecutable = this.getNginxExecutable();
        this.tempConfigName = this.getTempConfigName();
        this.currentConfig = this.loadCurrentConfig();
    }
    /** 加载当前配置 */
    loadCurrentConfig() {
        try {
            const tempConfigPath = path.join(this.nginxPath, this.tempConfigName);
            if (fs.existsSync(tempConfigPath)) {
                const content = fs.readFileSync(tempConfigPath, "utf-8");
                /** 匹配 include 指令中的配置文件名，支持各种路径格式 */
                const match = content.match(/include\s+[^\s;]+\s*\/\s*([^\/\s]+)\.conf\s*;/) ||
                    content.match(/include\s+([^\/\s]+)\.conf\s*;/);
                if (match) {
                    return match[1];
                }
            }
        }
        catch (error) {
            console.error("加载当前配置失败:", error);
        }
        return undefined;
    }
    /** 保存当前配置 */
    saveCurrentConfig(configName) {
        this.currentConfig = configName;
    }
    /** 获取当前配置名称 */
    getCurrentConfig() {
        return this.currentConfig;
    }
    /** 获取配置路径信息 */
    getPathInfo() {
        return {
            nginxPath: this.nginxPath,
            serversPath: this.serversPath,
        };
    }
    /** 扫描可用的server配置文件 */
    async scanServerConfigs() {
        try {
            if (!fs.existsSync(this.serversPath)) {
                vscode.window.showErrorMessage(`配置目录不存在: ${this.serversPath}`);
                return [];
            }
            const files = fs.readdirSync(this.serversPath);
            const configs = files
                .filter((file) => file.endsWith(".conf"))
                .map((file) => ({
                name: path.basename(file, ".conf"),
                filePath: path.join(this.serversPath, file),
            }));
            return configs;
        }
        catch (error) {
            vscode.window.showErrorMessage(`扫描配置文件失败: ${error}`);
            return [];
        }
    }
    /** 创建临时配置文件 */
    async createTempConfig(serverName) {
        try {
            const tempConfigPath = path.join(this.nginxPath, this.tempConfigName);
            /** 计算相对于nginx根目录的server配置路径 */
            const serverConfigPath = path.relative(this.nginxPath, path.join(this.serversPath, `${serverName}.conf`));
            /** 将反斜杠转换为正斜杠，因为nginx配置中通常使用正斜杠 */
            const normalizedServerConfigPath = serverConfigPath.replace(/\\/g, "/");
            const configContent = `#user  nobody;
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
    include ${normalizedServerConfigPath};
}
`;
            fs.writeFileSync(tempConfigPath, configContent, "utf-8");
            return true;
        }
        catch (error) {
            vscode.window.showErrorMessage(`创建临时配置文件失败: ${error}`);
            return false;
        }
    }
    /** 停止nginx进程 */
    async stopNginx() {
        try {
            /** Windows系统使用taskkill命令 */
            await execAsync(`taskkill /F /IM ${this.nginxExecutable}`, {
                cwd: this.nginxPath,
            });
            /** 等待进程完全停止 */
            await new Promise((resolve) => setTimeout(resolve, 2000));
        }
        catch (error) {
            /** 进程可能未运行，忽略错误 */
            console.log("nginx进程未运行或已停止");
        }
    }
    /** 启动nginx */
    async startNginx() {
        try {
            const nginxExe = path.join(this.nginxPath, this.nginxExecutable);
            /** 使用start命令在新窗口启动nginx */
            await execAsync(`start "" "${nginxExe}" -c ${this.tempConfigName}`, {
                cwd: this.nginxPath,
                windowsHide: true,
            });
            /** 等待nginx启动 */
            await new Promise((resolve) => setTimeout(resolve, 1000));
            return true;
        }
        catch (error) {
            vscode.window.showErrorMessage(`启动nginx失败: ${error}`);
            return false;
        }
    }
    /** 检查nginx状态 */
    async checkNginxStatus() {
        try {
            const { stdout } = await execAsync(`tasklist | findstr ${this.nginxExecutable}`);
            return stdout.includes(this.nginxExecutable);
        }
        catch (error) {
            return false;
        }
    }
    /** 切换并重启nginx配置 */
    async switchConfig(serverName) {
        try {
            vscode.window.showInformationMessage(`正在切换到配置: ${serverName}`);
            /** 创建临时配置文件 */
            const created = await this.createTempConfig(serverName);
            if (!created) {
                return false;
            }
            /** 停止现有nginx */
            vscode.window.showInformationMessage("正在停止nginx...");
            await this.stopNginx();
            /** 启动nginx */
            vscode.window.showInformationMessage("正在启动nginx...");
            const started = await this.startNginx();
            if (started) {
                this.saveCurrentConfig(serverName);
                vscode.window.showInformationMessage(`✅ nginx已成功切换到配置: ${serverName}`);
                return true;
            }
            else {
                vscode.window.showErrorMessage("nginx启动失败");
                return false;
            }
        }
        catch (error) {
            vscode.window.showErrorMessage(`切换配置失败: ${error}`);
            return false;
        }
    }
}
exports.NginxManager = NginxManager;


/***/ }),
/* 6 */
/***/ ((module) => {

module.exports = require("util");

/***/ }),
/* 7 */
/***/ ((module) => {

module.exports = require("child_process");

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