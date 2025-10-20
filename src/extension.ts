/** VSCode扩展主入口文件 */
import * as vscode from "vscode";
import { StatusBarManager } from "./utils/statusBarManager";

let statusBarManager: StatusBarManager | undefined;

/** 扩展激活时调用 */
export function activate(context: vscode.ExtensionContext) {
  console.log("Nginx Easy Switcher 插件已激活!");
  // console.log("🚀 Nginx配置切换插件启动中...");

  /** 显示激活提示 */
  // vscode.window.showInformationMessage("🎉 Nginx Easy Switcher 插件已成功激活！");

  /** 创建状态栏管理器 */
  statusBarManager = new StatusBarManager(context);
  statusBarManager.updateStatusBar();

  // console.log("✅ 状态栏管理器创建完成");

  /** 注册显示nginx配置命令 */
  const showConfigsCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.showConfigs",
    async () => {
      // console.log("🔧 执行显示nginx配置命令");
      if (statusBarManager) {
        await statusBarManager.showProjectConfigs();
      }
    }
  );

  /** 注册刷新状态栏命令 */
  const refreshCommand = vscode.commands.registerCommand(
    "nginxEasySwitcher.refresh",
    () => {
      // console.log("🔄 执行刷新命令");
      if (statusBarManager) {
        statusBarManager.updateStatusBar();
        vscode.window.showInformationMessage("Nginx配置状态已刷新");
      }
    }
  );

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
export function deactivate() {
  // console.log("👋 Nginx Easy Switcher 插件正在停用...");
  if (statusBarManager) {
    statusBarManager.dispose();
    statusBarManager = undefined;
  }
  console.log("✅ 插件已完全停用");
}
