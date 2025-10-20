/** 状态栏管理器，用于在VSCode左下角显示git标签图标 */
import * as vscode from "vscode";
import { ConfigManager } from "./configManager";
import { getProjectTagInfo, TTagInfo } from "./gitTagUtils";
import { WebviewProvider } from "./webviewProvider";

export class StatusBarManager {
  private statusBarItem: vscode.StatusBarItem;
  private context: vscode.ExtensionContext;

  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );

    this.statusBarItem.text = "$(tag-add) Git Tags";
    this.statusBarItem.tooltip = "🔍 点击查看Git标签信息";
    this.statusBarItem.command = "xpCreateGitTag.showTags";
    this.statusBarItem.show();

    context.subscriptions.push(this.statusBarItem);

    /** 延迟更新状态栏，避免初始化时的性能开销 */
    setTimeout(() => this.updateStatusBar(), 100);
  }

  /** 更新状态栏显示 */
  updateStatusBar(): void {
    /** 只在需要时获取项目配置，避免频繁读取 */
    const projects = ConfigManager.getProjects();
    if (projects.length === 0) {
      this.statusBarItem.text = "$(tag-add) Git Tags";
      this.statusBarItem.tooltip = "🔧 点击配置Git项目";
    } else {
      this.statusBarItem.text = `$(tag-add) Git Tags (${projects.length})`;
      this.statusBarItem.tooltip = `📊 已配置 ${projects.length} 个项目\n🔍 点击查看标签信息`;
    }
  }

  /** 显示项目标签信息 */
  async showProjectTags(): Promise<void> {
    const projects = ConfigManager.getProjects();

    if (projects.length === 0) {
      const action = await vscode.window.showInformationMessage(
        "🚀 Git Tags Manager\n\n尚未配置任何项目，点击下方按钮开始配置！",
        { modal: false },
        "📂 添加项目"
      );
      if (action === "📂 添加项目") {
        await this.addProject();
      }
      return;
    }

    if (projects.length === 1) {
      /** 单个项目直接显示标签信息 */
      await this.showSingleProjectTags(projects[0].path);
    } else {
      /** 多个项目显示选择列表 */
      await this.showMultipleProjectsMenu(projects);
    }
  }

  /** 显示单个项目的标签信息 */
  private async showSingleProjectTags(projectPath: string): Promise<void> {
    try {
      /** 只在用户点击时才执行Git操作，提升性能 */
      const tagInfo = getProjectTagInfo(projectPath);

      if (!tagInfo) {
        vscode.window.showErrorMessage(
          `❌ 项目路径无效或不是Git仓库: ${projectPath}`
        );
        return;
      }

      await this.displayTagInfo(tagInfo);
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 获取Git标签信息失败: ${error}`);
    }
  }

  /** 显示多个项目的选择菜单 */
  private async showMultipleProjectsMenu(
    projects: Array<{ name: string; path: string }>
  ): Promise<void> {
    console.log("🔍 [项目调试] 所有项目:", projects);

    const items = projects.map((project) => {
      const alias = ConfigManager.getProjectDisplayName(project.name);
      const displayName =
        alias !== project.name ? `${alias} (${project.name})` : project.name;

      // console.log(
      //   `🔍 [项目调试] 项目: ${project.name}, 别名: ${alias}, 显示名称: ${displayName}`
      // );

      return {
        label: `📁 ${displayName}`,
        // description: `📁 ${project.path}`,
        detail: "点击查看此项目的Git标签",
        // detail: `📁 ${project.path} >`,
        project,
      };
    });

    // items.push(
    //   {
    //     label: "$(add) 添加新项目",
    //     description: "配置新的Git项目",
    //     detail: "添加更多项目到列表中",
    //     project: undefined as any,
    //   },
    //   {
    //     label: "$(gear) 管理项目",
    //     description: "编辑或删除现有项目",
    //     detail: "对已配置的项目进行管理",
    //     project: undefined as any,
    //   },
    //   {
    //     label: "$(tag) 管理别名",
    //     description: "为项目设置别名",
    //     detail: "设置项目的显示别名",
    //     project: undefined as any,
    //   }
    // );

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: "选择要查看Git标签的项目",
      matchOnDescription: true,
      matchOnDetail: true,
    });

    if (!selected) return;

    if (selected.label.includes("添加新项目")) {
      await this.addProject();
    } else if (selected.label.includes("管理项目")) {
      await this.manageProjects();
    } else if (selected.label.includes("管理别名")) {
      await this.manageAliases();
    } else if (selected.project) {
      await this.showSingleProjectTags(selected.project.path);
    }
  }

  /** 显示标签信息 */
  private async displayTagInfo(tagInfo: TTagInfo): Promise<void> {
    const { projectName, projectPath } = tagInfo;

    /** 获取项目别名，用于VSCode标签页标题 */
    const alias = ConfigManager.getProjectDisplayName(projectName);
    const tabTitle =
      alias !== projectName
        ? alias
        : projectName; /** VSCode标签页只显示别名或项目名 */

    /** 获取项目打包地址URL */
    const projectUrl = ConfigManager.getProjectUrl(projectPath);

    /** 创建并显示webview */
    const panel = vscode.window.createWebviewPanel(
      "gitTagsInfo",
      `🏷️ Git Tags - ${tabTitle}` /** VSCode标签页标题 */,
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        enableCommandUris: true,
        retainContextWhenHidden: true,
      }
    );

    /** 使用WebviewProvider生成HTML内容，传递URL信息 */
    panel.webview.html = WebviewProvider.getWebviewContent(tagInfo, projectUrl);

    /** 处理webview消息 */
    panel.webview.onDidReceiveMessage(
      async (message) => {
        switch (message.command) {
          case "copyVersion":
            await vscode.env.clipboard.writeText(message.version);
            vscode.window.showInformationMessage(
              `✅ 已复制版本号: ${message.version}`
            );
            break;
          case "copyVersionAndOpen":
            await vscode.env.clipboard.writeText(message.version);
            if (message.url) {
              await vscode.env.openExternal(vscode.Uri.parse(message.url));
              vscode.window.showInformationMessage(
                `✅ 已复制版本号 ${message.version} 并打开打包地址`
              );
            }
            break;
          case "openTerminal":
            const terminal = vscode.window.createTerminal(
              `Git Tags - ${tabTitle}` /** 终端标题也使用别名 */
            );
            terminal.sendText(`cd "${tagInfo.projectPath}"`);
            terminal.show();
            vscode.window.showInformationMessage(
              `📂 已在终端中打开项目: ${tabTitle}`
            );
            break;
          case "refresh":
            /** 刷新时才重新执行Git操作 */
            const newTagInfo = getProjectTagInfo(tagInfo.projectPath);
            if (newTagInfo) {
              const newProjectUrl = ConfigManager.getProjectUrl(projectPath);
              panel.webview.html = WebviewProvider.getWebviewContent(
                newTagInfo,
                newProjectUrl
              );
            }
            break;
        }
      },
      undefined,
      this.context.subscriptions
    );
  }

  /** 添加新项目 */
  private async addProject(): Promise<void> {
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

    if (!projectName) return;

    const projectPathUri = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
      openLabel: "📂 选择项目文件夹",
      title: "选择Git项目所在的文件夹",
    });

    if (!projectPathUri || projectPathUri.length === 0) return;

    const projectPath = projectPathUri[0].fsPath;

    /** 询问是否配置打包地址URL */
    const projectUrl = await vscode.window.showInputBox({
      prompt: "🔗 配置打包地址URL（可选）",
      placeHolder: "例如: https://build.example.com/project-name",
      validateInput: (value) => {
        if (value && value.trim()) {
          try {
            new URL(value.trim());
            return null;
          } catch {
            return "请输入有效的URL地址";
          }
        }
        return null;
      },
    });

    try {
      const newProject: any = { name: projectName, path: projectPath };
      if (projectUrl && projectUrl.trim()) {
        newProject.url = projectUrl.trim();
      }

      await ConfigManager.addProject(newProject);
      this.updateStatusBar();

      const urlInfo =
        projectUrl && projectUrl.trim()
          ? `\n🔗 打包地址: ${projectUrl.trim()}`
          : "";

      vscode.window.showInformationMessage(
        `✅ 项目 "${projectName}" 添加成功！\n📁 路径: ${projectPath}${urlInfo}`
      );
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 添加项目失败: ${error}`);
    }
  }

  /** 管理项目配置 */
  private async manageProjects(): Promise<void> {
    const projects = ConfigManager.getProjects();

    const items = projects.map((project) => ({
      label: `$(repo) ${project.name}`,
      description: project.path,
      project,
    }));

    items.push({
      label: "$(add) 添加新项目",
      description: "",
      project: undefined as any,
    });

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: "选择要管理的项目",
    });

    if (!selected) return;

    if (selected.label.includes("添加新项目")) {
      await this.addProject();
    } else if (selected.project) {
      await this.showProjectManageOptions(selected.project);
    }
  }

  /** 显示项目管理选项 */
  private async showProjectManageOptions(project: {
    name: string;
    path: string;
  }): Promise<void> {
    const actions = ["删除项目", "编辑项目", "设置打包地址", "查看标签"];
    const action = await vscode.window.showQuickPick(actions, {
      placeHolder: `管理项目: ${project.name}`,
    });

    switch (action) {
      case "删除项目":
        const confirm = await vscode.window.showWarningMessage(
          `确定要删除项目 ${project.name} 吗？`,
          "确定",
          "取消"
        );
        if (confirm === "确定") {
          await ConfigManager.removeProject(project.path);
          this.updateStatusBar();
          vscode.window.showInformationMessage(`项目 ${project.name} 已删除`);
        }
        break;
      case "编辑项目":
        await this.editProject(project);
        break;
      case "设置打包地址":
        await this.editProjectUrl(project);
        break;
      case "查看标签":
        await this.showSingleProjectTags(project.path);
        break;
    }
  }

  /** 编辑项目配置 */
  private async editProject(project: {
    name: string;
    path: string;
  }): Promise<void> {
    const newName = await vscode.window.showInputBox({
      prompt: "输入新的项目名称",
      value: project.name,
    });

    if (!newName) return;

    const newPathUri = await vscode.window.showOpenDialog({
      canSelectFiles: false,
      canSelectFolders: true,
      canSelectMany: false,
      openLabel: "选择新的项目文件夹",
      defaultUri: vscode.Uri.file(project.path),
    });

    if (!newPathUri || newPathUri.length === 0) return;

    const newPath = newPathUri[0].fsPath;

    try {
      await ConfigManager.updateProject(project.path, {
        name: newName,
        path: newPath,
      });
      this.updateStatusBar();
      vscode.window.showInformationMessage(`项目 ${newName} 更新成功`);
    } catch (error) {
      vscode.window.showErrorMessage(`更新项目失败: ${error}`);
    }
  }

  /** 管理项目别名 */
  private async manageAliases(): Promise<void> {
    const projects = ConfigManager.getProjects();

    if (projects.length === 0) {
      vscode.window.showInformationMessage("📝 尚未配置任何项目");
      return;
    }

    const items = projects.map((project) => {
      const alias = ConfigManager.getProjectDisplayName(project.name);
      const hasAlias = alias !== project.name;

      return {
        label: `$(repo) ${project.name}`,
        description: hasAlias ? `📛 当前别名: ${alias}` : `💡 设置别名`,
        detail: hasAlias ? "点击修改或删除别名" : "点击为此项目设置别名",
        project,
      };
    });

    const selected = await vscode.window.showQuickPick(items, {
      placeHolder: "🎯 选择要管理别名的项目",
      matchOnDescription: true,
      matchOnDetail: true,
    });

    if (!selected || !selected.project) return;

    await this.editProjectAlias(selected.project);
  }

  /** 编辑项目别名 */
  private async editProjectAlias(project: {
    name: string;
    path: string;
  }): Promise<void> {
    const currentAlias = ConfigManager.getProjectDisplayName(project.name);
    const hasAlias = currentAlias !== project.name;

    const actions = hasAlias
      ? ["✏️ 修改别名", "🗑️ 删除别名", "❌ 取消"]
      : ["📝 设置别名", "❌ 取消"];

    const action = await vscode.window.showQuickPick(actions, {
      placeHolder: `管理项目 "${project.name}" 的别名`,
    });

    if (!action || action.includes("取消")) return;

    if (action.includes("删除别名")) {
      await ConfigManager.removeProjectAlias(project.name);
      vscode.window.showInformationMessage(
        `✅ 已删除项目 "${project.name}" 的别名`
      );
      return;
    }

    const newAlias = await vscode.window.showInputBox({
      prompt: hasAlias ? "修改项目别名" : "设置项目别名",
      value: hasAlias ? currentAlias : "",
      placeHolder: "输入项目别名（留空则删除别名）",
      validateInput: (value) => {
        if (value && value.length > 30) {
          return "别名长度不能超过30个字符";
        }
        return null;
      },
    });

    if (newAlias === undefined) return;

    try {
      if (newAlias.trim()) {
        await ConfigManager.setProjectAlias(project.name, newAlias.trim());
        vscode.window.showInformationMessage(
          `✅ 已${hasAlias ? "修改" : "设置"}项目 "${
            project.name
          }" 的别名为: ${newAlias.trim()}`
        );
      } else {
        await ConfigManager.removeProjectAlias(project.name);
        vscode.window.showInformationMessage(
          `✅ 已删除项目 "${project.name}" 的别名`
        );
      }
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 操作失败: ${error}`);
    }
  }

  /** 编辑项目打包地址 */
  private async editProjectUrl(project: {
    name: string;
    path: string;
  }): Promise<void> {
    const currentUrl = ConfigManager.getProjectUrl(project.path);

    const actions = currentUrl
      ? ["✏️ 修改打包地址", "🗑️ 删除打包地址", "❌ 取消"]
      : ["📝 设置打包地址", "❌ 取消"];

    const action = await vscode.window.showQuickPick(actions, {
      placeHolder: `管理项目 "${project.name}" 的打包地址`,
    });

    if (!action || action.includes("取消")) return;

    if (action.includes("删除打包地址")) {
      await ConfigManager.setProjectUrl(project.path, "");
      vscode.window.showInformationMessage(
        `✅ 已删除项目 "${project.name}" 的打包地址`
      );
      return;
    }

    const newUrl = await vscode.window.showInputBox({
      prompt: currentUrl ? "修改项目打包地址" : "设置项目打包地址",
      value: currentUrl || "",
      placeHolder: "输入打包地址URL（留空则删除）",
      validateInput: (value) => {
        if (value && value.trim()) {
          try {
            new URL(value.trim());
            return null;
          } catch {
            return "请输入有效的URL地址";
          }
        }
        return null;
      },
    });

    if (newUrl === undefined) return;

    try {
      await ConfigManager.setProjectUrl(project.path, newUrl.trim());
      if (newUrl.trim()) {
        vscode.window.showInformationMessage(
          `✅ 已${currentUrl ? "修改" : "设置"}项目 "${
            project.name
          }" 的打包地址为: ${newUrl.trim()}`
        );
      } else {
        vscode.window.showInformationMessage(
          `✅ 已删除项目 "${project.name}" 的打包地址`
        );
      }
    } catch (error) {
      vscode.window.showErrorMessage(`❌ 操作失败: ${error}`);
    }
  }

  /** 销毁状态栏 */
  dispose(): void {
    this.statusBarItem.dispose();
  }
}
