/** nginx配置文件管理器，用于管理多个项目的nginx配置 */
import * as vscode from "vscode";
import { TNginxProjectConfig } from "./nginxConfigUtils";
import path from "path";

/** nginx配置管理器 */
export class NginxConfigManager {
  private static readonly CONFIG_KEY = "nginxEasySwitcher";
  private static readonly PROJECTS_KEY = "projects";
  private static readonly ALIASES_KEY = "projectAliases";

  /** 获取配置的项目列表 */
  static getProjects(): TNginxProjectConfig[] {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = config.get<TNginxProjectConfig[]>(this.PROJECTS_KEY) || [];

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
  static async addProject(project: TNginxProjectConfig): Promise<void> {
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
    newProject: TNginxProjectConfig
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

  /** 获取项目的nginx配置路径 */
  static getProjectNginxPath(projectPath: string): string {
    const projects = this.getProjects();
    const project = projects.find((p) => p.path === projectPath);
    return project?.nginxPath || projectPath;
  }

  /** 获取项目的nginx工作根目录 */
  static getProjectNginxRoot(projectPath: string): string {
    const projects = this.getProjects();
    const project = projects.find((p) => p.path === projectPath);
    return project?.nginxRoot || path.dirname(projectPath);
  }

  /** 设置项目的nginx配置路径 */
  static async setProjectNginxPath(
    projectPath: string,
    nginxPath: string
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const index = projects.findIndex((p) => p.path === projectPath);
    if (index !== -1) {
      projects[index].nginxPath = nginxPath;
      await config.update(
        this.PROJECTS_KEY,
        projects,
        vscode.ConfigurationTarget.Global
      );
    }
  }

  /** 设置项目的nginx工作根目录 */
  static async setProjectNginxRoot(
    projectPath: string,
    nginxRoot: string
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const index = projects.findIndex((p) => p.path === projectPath);
    if (index !== -1) {
      projects[index].nginxRoot = nginxRoot;
      await config.update(
        this.PROJECTS_KEY,
        projects,
        vscode.ConfigurationTarget.Global
      );
    }
  }

  /** 设置项目的当前激活配置文件 */
  static async setProjectCurrentConfig(
    projectPath: string,
    currentConfig: string
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration(this.CONFIG_KEY);
    const projects = this.getProjects();

    const index = projects.findIndex((p) => p.path === projectPath);
    if (index !== -1) {
      projects[index].currentConfig = currentConfig;
      await config.update(
        this.PROJECTS_KEY,
        projects,
        vscode.ConfigurationTarget.Global
      );
    }
  }
}
