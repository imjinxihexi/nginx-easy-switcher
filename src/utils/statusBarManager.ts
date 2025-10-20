/** 状态栏管理器，用于在VSCode左下角显示nginx配置文件图标 */
import * as vscode from "vscode";
import * as fs from "fs";
import path from "path";
import { NginxConfigManager } from "./nginxConfigManager";
import {
  getNginxConfigInfo,
  getActiveNginxConfig,
  updateConfigActiveStatus,
  saveActiveNginxConfig,
  TNginxConfig,
  TNginxProjectConfig,
  switchNginxConfig,
} from "./nginxConfigUtils";
import { NginxWebviewProvider } from "./nginxWebviewProvider";

export class StatusBarManager {
  private statusBarItem: vscode.StatusBarItem;
  private context: vscode.ExtensionContext;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );

    this.statusBarItem.text = "$(server-environment) Nginx";
    this.statusBarItem.tooltip = "🔧 点击切换Nginx配置文件";
    this.statusBarItem.command = "nginxEasySwitcher.showConfigs";
    this.statusBarItem.show();

    context.subscriptions.push(this.statusBarItem);

    /** 延迟更新状态栏，避免初始化时的性能开销 */
    setTimeout(() => this.updateStatusBar(), 100);
  }

  /** 更新状态栏显示 */
  updateStatusBar(): void {
    /** 只在需要时获取项目配置，避免频繁读取 */
    const projects = NginxConfigManager.getProjects();
    if (projects.length === 0) {
      this.statusBarItem.text = "$(server-environment) Nginx";
      this.statusBarItem.tooltip = "🔧 点击配置Nginx项目";
    } else {
      this.statusBarItem.text = `$(server-environment) Nginx (${projects.length})`;
      this.statusBarItem.tooltip = `📊 已配置 ${projects.length} 个项目\n🔧 点击切换配置文件`;
    }
  }

  /** 显示项目nginx配置信息 */
  async showProjectConfigs(): Promise<void> {
    const projects = NginxConfigManager.getProjects();

    if (projects.length === 0) {
      const action = await vscode.window.showInformationMessage(
        "🚀 Nginx Easy Switcher\n\n尚未配置任何项目，点击下方按钮开始配置！",
        { modal: false },
        "📂 添加项目"
      );
      if (action === "📂 添加项目") {
        await this.addProject();
      }
      return;
    }

    if (projects.length === 1) {
      /** 单个项目直接显示配置文件 */
      await this.showSingleProjectConfigs(projects[0].path);
    } else {
      /** 多个项目显示选择列表 */
      await this.showMultipleProjectsMenu(projects);
    }
  }

  /** 显示单个项目的nginx配置信息 */
  private async showSingleProjectConfigs(projectPath: string): Promise<void> {
    try {
      const nginxPath = NginxConfigManager.getProjectNginxPath(projectPath);
      const configInfo = getNginxConfigInfo(nginxPath);

      if (!configInfo) {
        await this.handleNoNginxConfigs(projectPath, nginxPath);
        return;
      }

      /** 获取当前激活的配置文件 */
      const activeConfigName = getActiveNginxConfig(nginxPath);

      await this.displayNginxConfigInfo(
        projectPath,
        configInfo,
        activeConfigName
      );
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 获取nginx配置信息失败: ${error}`);
    }
  }

  /** 显示多个项目的选择菜单 */
  private async showMultipleProjectsMenu(
    projects: TNginxProjectConfig[]
  ): Promise<void> {
    console.log("🔍 [项目调试] 所有项目:", projects);

    const items = projects.map((project) => {
      const alias = NginxConfigManager.getProjectDisplayName(project.name);
      const displayName =
        alias !== project.name ? `${alias} (${project.name})` : project.name;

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
  private async displayNginxConfigInfo(
    projectPath: string,
    configInfo: {
      totalConfigs: number;
      totalSize: number;
      lastModified?: Date;
    },
    activeConfigName?: string
  ): Promise<void> {
    const project = NginxConfigManager.getProjects().find(
      (p) => p.path === projectPath
    );
    if (!project) return;

    /** 获取项目别名，用于VSCode标签页标题 */
    const alias = NginxConfigManager.getProjectDisplayName(project.name);
    const tabTitle = alias !== project.name ? alias : project.name;

    /** 创建并显示webview */
    const panel = vscode.window.createWebviewPanel(
      "nginxConfigInfo",
      `🔧 Nginx配置 - ${tabTitle}`,
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        enableCommandUris: true,
        retainContextWhenHidden: true,
      }
    );

    /** 使用NginxWebviewProvider生成HTML内容 */
    panel.webview.html = NginxWebviewProvider.getWebviewContent(
      project,
      configInfo,
      activeConfigName
    );

    /** 处理webview消息 */
    panel.webview.onDidReceiveMessage(
      async (message: any) => {
        switch (message.command) {
          case "switchConfig":
            const nginxRoot = project.nginxRoot || path.dirname(projectPath);
            const newActiveConfig = await this.switchToConfig(
              projectPath,
              message.configName,
              nginxRoot
            );
            if (newActiveConfig) {
              /** 切换成功后刷新界面显示 */
              const nginxPath =
                NginxConfigManager.getProjectNginxPath(projectPath);
              const updatedConfigInfo = getNginxConfigInfo(nginxPath);
              if (updatedConfigInfo) {
                /** 获取更新后的项目配置 */
                const projects = NginxConfigManager.getProjects();
                const updatedProject = projects.find(
                  (p) => p.path === projectPath
                );

                if (updatedProject) {
                  panel.webview.html = NginxWebviewProvider.getWebviewContent(
                    updatedProject,
                    updatedConfigInfo,
                    newActiveConfig
                  );
                } else {
                  /** 如果找不到项目，回退到原项目对象 */
                  panel.webview.html = NginxWebviewProvider.getWebviewContent(
                    project,
                    updatedConfigInfo,
                    newActiveConfig
                  );
                }

                /** 通知前端更新nginx根目录路径 */
                const currentNginxRoot =
                  NginxConfigManager.getProjectNginxRoot(projectPath);
                panel.webview.postMessage({
                  command: "updateNginxRootPath",
                  nginxRoot: currentNginxRoot,
                });
              }
            }
            break;
          case "openTerminal":
            const terminal = vscode.window.createTerminal(
              `Nginx配置 - ${tabTitle}`
            );
            terminal.sendText(`cd "${projectPath}"`);
            terminal.show();
            vscode.window.showInformationMessage(
              `📂 已在终端中打开项目: ${tabTitle}`
            );
            break;
          case "refresh":
            /** 刷新时重新获取配置信息 */
            const nginxPath =
              NginxConfigManager.getProjectNginxPath(projectPath);
            const newConfigInfo = getNginxConfigInfo(nginxPath);
            const currentActiveConfig = getActiveNginxConfig(nginxPath);
            if (newConfigInfo) {
              /** 获取更新后的项目配置 */
              const projects = NginxConfigManager.getProjects();
              const updatedProject = projects.find(
                (p) => p.path === projectPath
              );

              if (updatedProject) {
                panel.webview.html = NginxWebviewProvider.getWebviewContent(
                  updatedProject,
                  newConfigInfo,
                  currentActiveConfig
                );
              } else {
                /** 如果找不到项目，回退到原项目对象 */
                panel.webview.html = NginxWebviewProvider.getWebviewContent(
                  project,
                  newConfigInfo,
                  currentActiveConfig
                );
              }

              /** 通知前端更新nginx根目录路径 */
              const currentNginxRoot =
                NginxConfigManager.getProjectNginxRoot(projectPath);
              panel.webview.postMessage({
                command: "updateNginxRootPath",
                nginxRoot: currentNginxRoot,
              });
            }
            break;
          case "openConfigDir":
            const configDir =
              NginxConfigManager.getProjectNginxPath(projectPath);
            vscode.env.openExternal(vscode.Uri.file(configDir));
            vscode.window.showInformationMessage(
              `已打开nginx配置目录: ${configDir}`
            );
            break;
          case "reconfigureNginxPath":
            /** 直接调用重新配置nginx路径的方法 */
            await this.reconfigureNginxPathFromWebview(project, panel);
            break;
          case "getNginxRootPath":
            /** 获取nginx工作根目录路径 */
            const currentNginxRoot =
              NginxConfigManager.getProjectNginxRoot(projectPath);
            panel.webview.postMessage({
              command: "updateNginxRootPath",
              nginxRoot: currentNginxRoot,
            });
            break;
        }
      },
      undefined,
      this.context.subscriptions
    );
  }

  /** 切换到指定配置文件 */
  private async switchToConfig(
    projectPath: string,
    configName: string,
    nginxRoot?: string
  ): Promise<string | null> {
    try {
      /** 获取项目配置 */
      const project = NginxConfigManager.getProjects().find(
        (p) => p.path === projectPath
      );
      if (!project) {
        vscode.window.showErrorMessage("❌ 未找到项目配置");
        return null;
      }

      const nginxPath = NginxConfigManager.getProjectNginxPath(projectPath);
      const success = await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: "切换nginx配置中...",
          cancellable: false,
        },
        async (progress: any) => {
          progress.report({ increment: 30, message: "正在切换配置文件..." });

          /** 调用实际的nginx配置切换逻辑（根据项目配置决定是否重启服务） */
          const shouldRestart =
            project.autoRestart !== false; /** 默认true，除非明确设为false */
          const result = await switchNginxConfig(
            nginxPath,
            configName,
            nginxRoot,
            shouldRestart
          );

          progress.report({ increment: 70, message: "切换完成" });
          return result;
        }
      );

      if (success) {
        /** 保存新的激活配置 */
        await saveActiveNginxConfig(projectPath, configName);

        vscode.window.showInformationMessage(
          `✅ 已切换到nginx配置文件: ${configName}`
        );
        return configName; /** 返回新的激活配置名 */
      } else {
        vscode.window.showErrorMessage("❌ nginx配置切换失败");
        return null;
      }
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 切换配置文件失败: ${error}`);
      return null;
    }
  }

  /** 添加新项目 */
  private async addProject(): Promise<void> {
    const projectName = await vscode.window.showInputBox({
      prompt: "📝 请输入项目名称",
      placeHolder: "例如: my-awesome-project",
      validateInput: (value: string) => {
        if (!value || value.trim().length === 0) {
          return "项目名称不能为空";
        }
        if (value.length > 50) {
          return "项目名称不能超过50个字符";
        }
        return null;
      },
    });

    if (!projectName) return;

    const projectPathUri = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
      openLabel: "📂 选择项目文件夹",
      title: "选择项目所在的文件夹",
    });

    if (!projectPathUri || projectPathUri.length === 0) return;

    const projectPath = projectPathUri[0].fsPath;

    /** 询问是否配置自定义nginx配置路径 */
    const nginxPath = await vscode.window.showInputBox({
      prompt: "🔧 配置nginx配置文件目录（可选）",
      placeHolder: "例如: /etc/nginx/conf.d 或留空使用项目目录",
      value: projectPath,
      validateInput: (value: string) => {
        if (value && value.trim()) {
          const fs = require("fs");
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
      value: path.dirname(projectPath),
      validateInput: (value: string) => {
        if (value && value.trim()) {
          const fs = require("fs");
          if (!fs.existsSync(value.trim())) {
            return `目录不存在: ${value.trim()}`;
          }
        }
        return null;
      },
    });

    /** 询问是否自动重启nginx服务 */
    const autoRestart = await vscode.window.showQuickPick(
      [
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
      ],
      {
        placeHolder: "切换配置后是否自动重启nginx服务？",
      }
    );

    try {
      const newProject: TNginxProjectConfig = {
        name: projectName,
        path: projectPath,
      };

      if (nginxPath && nginxPath.trim() && nginxPath.trim() !== projectPath) {
        newProject.nginxPath = nginxPath.trim();
      }

      if (
        nginxRoot &&
        nginxRoot.trim() &&
        nginxRoot.trim() !== path.dirname(projectPath)
      ) {
        newProject.nginxRoot = nginxRoot.trim();
      }

      if (autoRestart !== undefined) {
        newProject.autoRestart = autoRestart.value;
      }

      await NginxConfigManager.addProject(newProject);
      this.updateStatusBar();

      const nginxInfo =
        (nginxPath && nginxPath.trim() && nginxPath.trim() !== projectPath) ||
        (nginxRoot &&
          nginxRoot.trim() &&
          nginxRoot.trim() !== path.dirname(projectPath)) ||
        (autoRestart !== undefined && !autoRestart.value)
          ? `\n🔧 nginx配置目录: ${
              nginxPath && nginxPath.trim() !== projectPath
                ? nginxPath.trim()
                : "使用项目目录"
            }` +
            `\n🏠 nginx工作目录: ${
              nginxRoot && nginxRoot.trim() !== path.dirname(projectPath)
                ? nginxRoot.trim()
                : "自动推测"
            }` +
            `\n🔄 自动重启服务: ${
              autoRestart !== undefined
                ? autoRestart.value
                  ? "是"
                  : "否"
                : "是"
            }`
          : "";

      vscode.window.showInformationMessage(
        `✅ 项目 "${projectName}" 添加成功！\n📁 路径: ${projectPath}${nginxInfo}`
      );
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 添加项目失败: ${error}`);
    }
  }

  /** 处理未找到nginx配置文件的情况 */
  private async handleNoNginxConfigs(
    projectPath: string,
    nginxPath: string
  ): Promise<void> {
    const project = NginxConfigManager.getProjects().find(
      (p) => p.path === projectPath
    );
    if (!project) return;

    const projectName = NginxConfigManager.getProjectDisplayName(project.name);

    /** 检查目录是否存在 */
    const pathExists = fs.existsSync(nginxPath);

    let message = `❌ 项目 "${projectName}" 未找到nginx配置文件\n\n`;
    message += `📁 当前nginx配置目录: ${nginxPath}\n\n`;

    if (!pathExists) {
      message += `❌ 目录不存在\n`;
      message += `💡 请检查路径是否正确，或重新配置nginx配置目录\n`;
    } else {
      message += `❌ 目录存在但未找到配置文件\n`;
      message += `💡 请检查目录中是否有 .conf 或 .nginx 文件\n`;
    }

    const actions = [
      "🔧 重新配置nginx路径",
      "📁 查看目录内容",
      "❓ 查看帮助文档",
    ];

    const action = await vscode.window.showErrorMessage(
      message,
      { modal: true },
      ...actions
    );

    switch (action) {
      case "🔧 重新配置nginx路径":
        await this.reconfigureNginxPath(project);
        break;
      case "📁 查看目录内容":
        await vscode.env.openExternal(vscode.Uri.file(nginxPath));
        vscode.window.showInformationMessage(
          `已打开nginx配置目录: ${nginxPath}`
        );
        break;
      case "❓ 查看帮助文档":
        vscode.env.openExternal(
          vscode.Uri.parse(
            "https://github.com/LeonX/nginx-easy-switcher#readme"
          )
        );
        break;
    }
  }

  /** 从webview重新配置nginx路径 */
  private async reconfigureNginxPathFromWebview(
    project: TNginxProjectConfig,
    panel: vscode.WebviewPanel
  ): Promise<void> {
    const currentNginxPath = NginxConfigManager.getProjectNginxPath(
      project.path
    );
    const currentNginxRoot = NginxConfigManager.getProjectNginxRoot(
      project.path
    );

    /** 第一步：配置nginx配置文件目录 */
    const newNginxPath = await vscode.window.showInputBox({
      prompt: "🔧 配置nginx配置文件目录",
      value: currentNginxPath,
      placeHolder: "请输入nginx配置文件所在目录的完整路径",
      validateInput: (value: string) => {
        if (!value || value.trim().length === 0) {
          return "nginx配置目录路径不能为空";
        }
        if (!fs.existsSync(value.trim())) {
          return `目录不存在: ${value.trim()}`;
        }
        return null;
      },
    });

    if (!newNginxPath || !newNginxPath.trim()) return;

    /** 第二步：配置nginx工作根目录 */
    const newNginxRoot = await vscode.window.showInputBox({
      prompt: "🏠 配置nginx工作根目录",
      value: currentNginxRoot,
      placeHolder: "请输入nginx.exe所在目录的完整路径（通常是nginx安装根目录）",
      validateInput: (value: string) => {
        if (!value || value.trim().length === 0) {
          return "nginx工作根目录路径不能为空";
        }
        if (!fs.existsSync(value.trim())) {
          return `目录不存在: ${value.trim()}`;
        }
        return null;
      },
    });

    if (!newNginxRoot || !newNginxRoot.trim()) return;

    try {
      /** 更新两个路径配置 */
      await NginxConfigManager.setProjectNginxPath(
        project.path,
        newNginxPath.trim()
      );
      await NginxConfigManager.setProjectNginxRoot(
        project.path,
        newNginxRoot.trim()
      );

      /** 验证新路径 */
      const configInfo = getNginxConfigInfo(newNginxPath.trim());
      if (configInfo) {
        vscode.window.showInformationMessage(
          `✅ nginx配置路径已更新!\n📁 配置文件目录: ${newNginxPath.trim()}\n🏠 工作根目录: ${newNginxRoot.trim()}\n📄 找到 ${
            configInfo.totalConfigs
          } 个配置文件`
        );

        /** 重新显示配置信息 */
        const nginxPath = NginxConfigManager.getProjectNginxPath(project.path);
        const updatedConfigInfo = getNginxConfigInfo(nginxPath);
        const updatedActiveConfig = getActiveNginxConfig(nginxPath);

        if (updatedConfigInfo) {
          /** 获取更新后的项目配置 */
          const projects = NginxConfigManager.getProjects();
          const updatedProject = projects.find((p) => p.path === project.path);

          if (updatedProject) {
            panel.webview.html = NginxWebviewProvider.getWebviewContent(
              updatedProject,
              updatedConfigInfo,
              updatedActiveConfig
            );
          } else {
            /** 如果找不到项目，回退到原项目对象 */
            panel.webview.html = NginxWebviewProvider.getWebviewContent(
              project,
              updatedConfigInfo,
              updatedActiveConfig
            );
          }

          /** 通知前端更新nginx根目录路径 */
          const currentNginxRoot = NginxConfigManager.getProjectNginxRoot(
            project.path
          );
          panel.webview.postMessage({
            command: "updateNginxRootPath",
            nginxRoot: currentNginxRoot,
          });
        }

        /** 关闭webview面板 */
        panel.dispose();
      } else {
        vscode.window.showWarningMessage(
          `⚠️ 路径已更新，但仍未找到配置文件。\n请确保目录中包含 .conf 或 .nginx 文件。`
        );
      }
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 更新nginx配置路径失败: ${error}`);
    }
  }

  /** 重新配置nginx路径 */
  private async reconfigureNginxPath(
    project: TNginxProjectConfig
  ): Promise<void> {
    const newNginxPath = await vscode.window.showInputBox({
      prompt: "🔧 重新配置nginx配置文件目录",
      value: project.nginxPath || project.path,
      placeHolder: "请输入nginx配置文件所在目录的完整路径",
      validateInput: (value: string) => {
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
        await NginxConfigManager.setProjectNginxPath(
          project.path,
          newNginxPath.trim()
        );

        /** 验证新路径 */
        const configInfo = getNginxConfigInfo(newNginxPath.trim());
        if (configInfo) {
          vscode.window.showInformationMessage(
            `✅ nginx配置路径已更新!\n📁 新路径: ${newNginxPath.trim()}\n📄 找到 ${
              configInfo.totalConfigs
            } 个配置文件`
          );
        } else {
          vscode.window.showWarningMessage(
            `⚠️ 路径已更新，但仍未找到配置文件。\n请确保目录中包含 .conf 或 .nginx 文件。`
          );
        }
      } catch (error) {
        vscode.window.showErrorMessage(`❌ 更新nginx配置路径失败: ${error}`);
      }
    }
  }

  /** 销毁状态栏 */
  dispose(): void {
    this.statusBarItem.dispose();
  }
}
