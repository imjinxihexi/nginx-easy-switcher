/** VSCode扩展主入口文件 */
import * as vscode from "vscode";
import { StatusBarManager } from "./utils/statusBarManager";

/** 状态栏管理器实例 */
let statusBarManager: StatusBarManager | undefined;

/** 扩展激活时调用 */
export function activate(context: vscode.ExtensionContext) {
  console.log("Nginx Easy Switcher 插件已激活!");

  /** 创建状态栏管理器 */
  statusBarManager = new StatusBarManager();
  console.log("✅ 状态栏管理器创建完成");

  /** 注册显示nginx配置命令 */
  const showConfigsCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.showConfigs",
    async () => {
      if (statusBarManager) {
        await statusBarManager.showProjectConfigs();
      }
    }
  );

  /** 注册刷新状态栏命令 */
  const refreshCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.refresh",
    () => {
      if (statusBarManager) {
        statusBarManager.updateStatusBar();
        vscode.window.showInformationMessage("Nginx配置状态已刷新");
      }
    }
  );

  /** 注册设置nginx路径命令 */
  const setNginxPathCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.setNginxPath",
    async () => {
      const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
      const currentPath = config.get<string>("nginxPath", "nginx/nginx-1.25.5");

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
        await config.update(
          "nginxPath",
          input,
          vscode.ConfigurationTarget.Workspace
        );
        vscode.window.showInformationMessage(`Nginx路径已更新为: ${input}`);
        if (statusBarManager) {
          statusBarManager.updateStatusBar();
        }
      }
    }
  );

  /** 注册设置servers路径命令 */
  const setServersPathCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.setServersPath",
    async () => {
      const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
      const currentPath = config.get<string>("serversPath", "conf/servers");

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
        await config.update(
          "serversPath",
          input,
          vscode.ConfigurationTarget.Workspace
        );
        vscode.window.showInformationMessage(
          `Server配置目录已更新为: ${input}`
        );
        if (statusBarManager) {
          statusBarManager.updateStatusBar();
        }
      }
    }
  );

  /** 监听配置变化 */
  const configWatcher = vscode.workspace.onDidChangeConfiguration((event) => {
    if (event.affectsConfiguration("nginxEasySwitcher")) {
      if (statusBarManager) {
        statusBarManager.updateStatusBar();
      }
    }
  });

  /** 添加到订阅列表 */
  context.subscriptions.push(
    showConfigsCommand,
    refreshCommand,
    setNginxPathCommand,
    setServersPathCommand,
    configWatcher,
    statusBarManager
  );

  console.log("📌 插件完全启动完成！可以在右下角看到Nginx图标");
}

/** 扩展停用时调用 */
export function deactivate() {
  console.log("👋 Nginx Easy Switcher 插件正在停用...");
  if (statusBarManager) {
    statusBarManager.dispose();
    statusBarManager = undefined;
  }
  console.log("✅ 插件已完全停用");
}
