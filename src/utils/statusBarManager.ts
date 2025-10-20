/** 状态栏管理器，处理VSCode状态栏显示和交互 */
import * as vscode from "vscode";
import { NginxManager } from "./nginxManager";

/** 状态栏管理器类 */
class StatusBarManager {
  private statusBarItem: vscode.StatusBarItem;
  private nginxManager: NginxManager;

  constructor() {
    /** 创建状态栏项，显示在右侧 */
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );

    /** 初始化nginx管理器 */
    this.nginxManager = new NginxManager();

    /** 设置状态栏点击命令 */
    this.statusBarItem.command = "nginxEasySwitcher.showConfigs";

    /** 初始化状态栏显示 */
    this.updateStatusBar();
    this.statusBarItem.show();
  }

  /** 更新状态栏显示 */
  updateStatusBar(): void {
    /** 重新加载配置 */
    this.nginxManager.reloadConfig();
    
    const currentConfig = this.nginxManager.getCurrentConfig();
    const pathInfo = this.nginxManager.getPathInfo();
    
    if (currentConfig) {
      this.statusBarItem.text = `$(server) Nginx: ${currentConfig}`;
      this.statusBarItem.tooltip = `当前Nginx配置: ${currentConfig}\n点击切换配置\n\nNginx路径: ${pathInfo.nginxPath}\nServers路径: ${pathInfo.serversPath}`;
    } else {
      this.statusBarItem.text = "$(server) Nginx: 未配置";
      this.statusBarItem.tooltip = `点击选择Nginx配置\n\nNginx路径: ${pathInfo.nginxPath}\nServers路径: ${pathInfo.serversPath}`;
    }
  }

  /** 显示配置选择列表 */
  async showProjectConfigs(): Promise<void> {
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
          const restart = await vscode.window.showWarningMessage(
            "已经是当前配置，是否重启nginx?",
            "重启",
            "取消"
          );

          if (restart === "重启") {
            await this.nginxManager.switchConfig(selected.config.name);
            this.updateStatusBar();
          }
        } else {
          /** 切换到新配置 */
          const success = await this.nginxManager.switchConfig(
            selected.config.name
          );
          if (success) {
            this.updateStatusBar();
          }
        }
      }
    } catch (error) {
      vscode.window.showErrorMessage(`显示配置列表失败: ${error}`);
    }
  }

  /** 释放资源 */
  dispose(): void {
    this.statusBarItem.dispose();
  }
}

export { StatusBarManager };
