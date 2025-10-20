/** 配置管理器，用于管理多个项目的配置 */
import * as vscode from "vscode";
import { TProjectConfig } from "./gitTagUtils";

export class ConfigManager {
  private static readonly CONFIG_KEY = "xpCreateGitTag";
  private static readonly PROJECTS_KEY = "projects";
  private static readonly ALIASES_KEY = "projectAliases";

  /** 获取配置的项目列表 */
  static getProjects(): TProjectConfig[] {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = config.get<TProjectConfig[]>(this.PROJECTS_KEY) || [];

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
  static getAliases(): Record<string, string> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    return config.get<Record<string, string>>(this.ALIASES_KEY) || {};
  }

  /** 获取项目的显示名称（优先使用别名） */
  static getProjectDisplayName(projectName: string): string {
    const aliases = this.getAliases();
    return aliases[projectName] || projectName;
  }

  /** 获取项目的URL配置 */
  static getProjectUrl(projectPath: string): string | undefined {
    const projects = this.getProjects();
    const project = projects.find((p) => p.path === projectPath);
    return project?.url;
  }

  /** 设置项目URL */
  static async setProjectUrl(projectPath: string, url: string): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const index = projects.findIndex((p) => p.path === projectPath);
    if (index !== -1) {
      if (url.trim()) {
        projects[index].url = url.trim();
      } else {
        delete projects[index].url;
      }

      await config.update(
        this.PROJECTS_KEY,
        projects,
        vscode.ConfigurationTarget.Global
      );
    }
  }

  /** 设置项目别名 */
  static async setProjectAlias(
    projectName: string,
    alias: string
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const aliases = this.getAliases();

    if (alias.trim()) {
      aliases[projectName] = alias.trim();
    } else {
      delete aliases[projectName];
    }

    await config.update(
      this.ALIASES_KEY,
      aliases,
      vscode.ConfigurationTarget.Global
    );
  }

  /** 删除项目别名 */
  static async removeProjectAlias(projectName: string): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const aliases = this.getAliases();

    delete aliases[projectName];

    await config.update(
      this.ALIASES_KEY,
      aliases,
      vscode.ConfigurationTarget.Global
    );
  }

  /** 添加项目到配置 */
  static async addProject(project: TProjectConfig): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    /** 检查项目是否已存在 */
    const exists = projects.some((p) => p.path === project.path);
    if (exists) {
      throw new Error(`项目 ${project.name} 已存在`);
    }

    projects.push(project);
    await config.update(
      this.PROJECTS_KEY,
      projects,
      vscode.ConfigurationTarget.Global
    );
  }

  /** 移除项目从配置 */
  static async removeProject(projectPath: string): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const filteredProjects = projects.filter((p) => p.path !== projectPath);
    await config.update(
      this.PROJECTS_KEY,
      filteredProjects,
      vscode.ConfigurationTarget.Global
    );
  }

  /** 更新项目配置 */
  static async updateProject(
    oldPath: string,
    newProject: TProjectConfig
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const index = projects.findIndex((p) => p.path === oldPath);
    if (index !== -1) {
      projects[index] = newProject;
      await config.update(
        this.PROJECTS_KEY,
        projects,
        vscode.ConfigurationTarget.Global
      );
    }
  }
}
