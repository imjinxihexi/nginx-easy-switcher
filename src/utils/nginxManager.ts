/** Nginx管理工具类，处理配置扫描、切换和重启 */
import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

/** Server配置文件信息类型 */
type TServerConfig = {
  name: string;
  filePath: string;
};

/** Nginx管理器类 */
class NginxManager {
  private nginxPath: string;
  private serversPath: string;
  private nginxExecutable: string;
  private tempConfigName: string;
  private currentConfig: string | undefined;

  constructor() {
    this.nginxPath = this.getNginxPath();
    this.serversPath = this.getServersPath();
    this.nginxExecutable = this.getNginxExecutable();
    this.tempConfigName = this.getTempConfigName();
    this.currentConfig = this.loadCurrentConfig();
  }

  /** 获取nginx根目录路径 */
  private getNginxPath(): string {
    const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
    const configPath = config.get<string>("nginxPath", "nginx/nginx-1.25.5");

    /** 如果是绝对路径，直接使用 */
    if (path.isAbsolute(configPath)) {
      return configPath;
    }

    /** 如果是相对路径，相对于工作区根目录 */
    const workspaceRoot =
      vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || "";
    return path.join(workspaceRoot, configPath);
  }

  /** 获取servers配置目录路径 */
  private getServersPath(): string {
    const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
    const configPath = config.get<string>("serversPath", "conf/servers");

    /** 如果是绝对路径，直接使用 */
    if (path.isAbsolute(configPath)) {
      return configPath;
    }

    /** 如果是相对路径，相对于nginx根目录 */
    return path.join(this.nginxPath, configPath);
  }

  /** 获取nginx可执行文件名 */
  private getNginxExecutable(): string {
    const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
    return config.get<string>("nginxExecutable", "nginx.exe");
  }

  /** 获取临时配置文件名 */
  private getTempConfigName(): string {
    const config = vscode.workspace.getConfiguration("nginxEasySwitcher");
    return config.get<string>("tempConfigName", "temp_nginx.conf");
  }

  /** 重新加载配置 */
  reloadConfig(): void {
    this.nginxPath = this.getNginxPath();
    this.serversPath = this.getServersPath();
    this.nginxExecutable = this.getNginxExecutable();
    this.tempConfigName = this.getTempConfigName();
    this.currentConfig = this.loadCurrentConfig();
  }

  /** 加载当前配置 */
  private loadCurrentConfig(): string | undefined {
    try {
      const tempConfigPath = path.join(this.nginxPath, this.tempConfigName);
      if (fs.existsSync(tempConfigPath)) {
        const content = fs.readFileSync(tempConfigPath, "utf-8");
        /** 匹配 include 指令中的配置文件名，支持各种路径格式 */
        const match =
          content.match(/include\s+[^\s;]+\s*\/\s*([^\/\s]+)\.conf\s*;/) ||
          content.match(/include\s+([^\/\s]+)\.conf\s*;/);
        if (match) {
          return match[1];
        }
      }
    } catch (error) {
      console.error("加载当前配置失败:", error);
    }
    return undefined;
  }

  /** 保存当前配置 */
  private saveCurrentConfig(configName: string): void {
    this.currentConfig = configName;
  }

  /** 获取当前配置名称 */
  getCurrentConfig(): string | undefined {
    return this.currentConfig;
  }

  /** 获取配置路径信息 */
  getPathInfo(): { nginxPath: string; serversPath: string } {
    return {
      nginxPath: this.nginxPath,
      serversPath: this.serversPath,
    };
  }

  /** 扫描可用的server配置文件 */
  async scanServerConfigs(): Promise<TServerConfig[]> {
    try {
      if (!fs.existsSync(this.serversPath)) {
        vscode.window.showErrorMessage(`配置目录不存在: ${this.serversPath}`);
        return [];
      }

      const files = fs.readdirSync(this.serversPath);
      const configs: TServerConfig[] = files
        .filter((file) => file.endsWith(".conf"))
        .map((file) => ({
          name: path.basename(file, ".conf"),
          filePath: path.join(this.serversPath, file),
        }));

      return configs;
    } catch (error) {
      vscode.window.showErrorMessage(`扫描配置文件失败: ${error}`);
      return [];
    }
  }

  /** 创建临时配置文件 */
  private async createTempConfig(serverName: string): Promise<boolean> {
    try {
      const tempConfigPath = path.join(this.nginxPath, this.tempConfigName);

      /** 计算相对于nginx根目录的server配置路径 */
      const serverConfigPath = path.relative(
        this.nginxPath,
        path.join(this.serversPath, `${serverName}.conf`)
      );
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
    } catch (error) {
      vscode.window.showErrorMessage(`创建临时配置文件失败: ${error}`);
      return false;
    }
  }

  /** 停止nginx进程 */
  private async stopNginx(): Promise<void> {
    try {
      /** Windows系统使用taskkill命令 */
      await execAsync(`taskkill /F /IM ${this.nginxExecutable}`, {
        cwd: this.nginxPath,
      });
      /** 等待进程完全停止 */
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      /** 进程可能未运行，忽略错误 */
      console.log("nginx进程未运行或已停止");
    }
  }

  /** 启动nginx */
  private async startNginx(): Promise<boolean> {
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
    } catch (error) {
      vscode.window.showErrorMessage(`启动nginx失败: ${error}`);
      return false;
    }
  }

  /** 检查nginx状态 */
  async checkNginxStatus(): Promise<boolean> {
    try {
      const { stdout } = await execAsync(
        `tasklist | findstr ${this.nginxExecutable}`
      );
      return stdout.includes(this.nginxExecutable);
    } catch (error) {
      return false;
    }
  }

  /** 切换并重启nginx配置 */
  async switchConfig(serverName: string): Promise<boolean> {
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
        vscode.window.showInformationMessage(
          `✅ nginx已成功切换到配置: ${serverName}`
        );
        return true;
      } else {
        vscode.window.showErrorMessage("nginx启动失败");
        return false;
      }
    } catch (error) {
      vscode.window.showErrorMessage(`切换配置失败: ${error}`);
      return false;
    }
  }
}

export { NginxManager, TServerConfig };
