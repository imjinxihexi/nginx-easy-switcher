/** nginx配置文件管理工具 */
import * as vscode from "vscode";
import * as fs from "fs";
import * as path from "path";

/** nginx配置文件类型 */
export type TNginxConfig = {
  name: string;
  path: string;
  isActive: boolean;
  content?: string;
  lastModified?: Date;
  size?: number;
};

/** nginx项目配置类型 */
export type TNginxProjectConfig = {
  name: string;
  path: string;
  nginxPath?: string /** nginx配置文件目录路径 */;
  nginxRoot?: string /** nginx工作根目录路径 */;
  autoRestart?: boolean /** 是否自动重启nginx服务 */;
  currentConfig?: string /** 当前激活的配置文件名 */;
};

/** 获取nginx配置文件列表 */
export function getNginxConfigs(configPath: string): TNginxConfig[] {
  try {
    if (!fs.existsSync(configPath)) {
      return [];
    }

    const files = fs.readdirSync(configPath);
    const nginxConfigs: TNginxConfig[] = [];

    for (const file of files) {
      const filePath = path.join(configPath, file);
      const stat = fs.statSync(filePath);

      /** 只处理.conf和.nginx文件，且排除隐藏文件 */
      if (
        stat.isFile() &&
        (file.endsWith(".conf") || file.endsWith(".nginx")) &&
        !file.startsWith(".")
      ) {
        const content = fs.readFileSync(filePath, "utf8");
        nginxConfigs.push({
          name: file,
          path: filePath,
          isActive: false /** 默认都不是激活状态 */,
          content: content,
          lastModified: stat.mtime,
          size: stat.size,
        });
      }
    }

    return nginxConfigs.sort((a, b) => {
      /** 按修改时间倒序排列，最新的在前 */
      return (
        (b.lastModified?.getTime() || 0) - (a.lastModified?.getTime() || 0)
      );
    });
  } catch (error) {
    console.error("获取nginx配置文件失败:", error);
    return [];
  }
}

/** 获取配置文件内容 */
export function getConfigContent(configPath: string): string | undefined {
  try {
    if (!fs.existsSync(configPath)) {
      return undefined;
    }
    return fs.readFileSync(configPath, "utf8");
  } catch (error) {
    console.error("读取配置文件失败:", error);
    return undefined;
  }
}

/** 切换nginx配置文件 */
export async function switchNginxConfig(
  configPath: string,
  targetConfigName: string,
  nginxRoot?: string,
  restartService: boolean = true
): Promise<boolean> {
  try {
    console.log(`切换nginx配置: ${configPath} -> ${targetConfigName}`);

    /** 确定nginx工作目录 */
    const nginxWorkDir = nginxRoot || path.dirname(configPath);

    /** 获取目标配置文件路径 */
    const targetConfigPath = path.join(configPath, targetConfigName);
    if (!fs.existsSync(targetConfigPath)) {
      throw new Error(`目标配置文件不存在: ${targetConfigPath}`);
    }

    /** 读取目标配置文件内容 */
    const targetConfigContent = fs.readFileSync(targetConfigPath, "utf8");

    /** 创建临时配置文件 */
    const tempConfigPath = await createTempNginxConfig(
      targetConfigContent,
      nginxWorkDir
    );

    if (tempConfigPath) {
      /** 备份当前配置文件（如果存在） */
      await backupCurrentNginxConfig(nginxWorkDir);

      /** 复制临时配置文件到nginx配置目录 */
      await copyTempConfigToNginx(tempConfigPath, nginxWorkDir);

      /** 清理临时文件 */
      fs.unlinkSync(tempConfigPath);

      /** 根据用户选择决定是否重启nginx服务 */
      if (restartService) {
        const restartSuccess = await restartNginx(nginxWorkDir);

        if (restartSuccess) {
          console.log(`✅ nginx配置已切换并重启服务: ${targetConfigName}`);
          return true;
        } else {
          console.error("❌ nginx重启失败，但配置文件已更新");
          return false;
        }
      } else {
        console.log(
          `✅ nginx配置文件已更新，但未重启服务: ${targetConfigName}`
        );
        return true;
      }
    } else {
      throw new Error("创建临时配置文件失败");
    }
  } catch (error) {
    console.error("切换nginx配置失败:", error);
    return false;
  }
}

/** 获取当前激活的nginx配置文件 */
export function getActiveNginxConfig(configPath: string): string | undefined {
  try {
    /** 这里可以实现检测当前激活配置的逻辑 */
    /** 例如：检查软链接、读取nginx进程信息等 */

    /** 检查是否有存储的激活配置信息 */
    const projects =
      require("./nginxConfigManager").NginxConfigManager.getProjects();
    const project = projects.find(
      (p: any) =>
        (p.nginxPath || p.path) === configPath || p.path === configPath
    );

    if (project && project.currentConfig) {
      return project.currentConfig;
    }

    /** 如果没有存储的激活配置，返回第一个配置文件作为默认 */
    const configs = getNginxConfigs(configPath);
    return configs.length > 0 ? configs[0].name : undefined;
  } catch (error) {
    console.error("获取当前激活配置失败:", error);
    return undefined;
  }
}

/** 更新配置文件激活状态 */
export function updateConfigActiveStatus(
  configs: TNginxConfig[],
  activeConfigName: string
): TNginxConfig[] {
  return configs.map((config) => ({
    ...config,
    isActive: config.name === activeConfigName,
  }));
}

/** 保存当前激活的配置文件 */
export async function saveActiveNginxConfig(
  projectPath: string,
  configName: string
): Promise<void> {
  try {
    const { NginxConfigManager } = require("./nginxConfigManager");
    await NginxConfigManager.setProjectCurrentConfig(projectPath, configName);
  } catch (error) {
    console.error("保存当前激活配置失败:", error);
  }
}

/** 创建临时nginx配置文件 */
async function createTempNginxConfig(
  serverConfigContent: string,
  nginxWorkDir: string
): Promise<string | null> {
  try {
    /** 确保nginx工作目录存在 */
    if (!fs.existsSync(nginxWorkDir)) {
      fs.mkdirSync(nginxWorkDir, { recursive: true });
      console.log(`已创建nginx工作目录: ${nginxWorkDir}`);
    }

    const tempConfigPath = path.join(nginxWorkDir, "temp_nginx.conf");

    const nginxConfig = `# Nginx临时配置文件 - 由VS Code扩展生成
#user  nobody;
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
    ${serverConfigContent}
}`;

    fs.writeFileSync(tempConfigPath, nginxConfig);
    return tempConfigPath;
  } catch (error) {
    console.error("创建临时nginx配置文件失败:", error);
    return null;
  }
}

/** 备份当前nginx配置文件 */
async function backupCurrentNginxConfig(nginxWorkDir: string): Promise<void> {
  try {
    const confDir = path.join(nginxWorkDir, "conf");
    const currentConfigPath = path.join(confDir, "nginx.conf");

    if (fs.existsSync(currentConfigPath)) {
      /** 确保conf目录存在（虽然此时应该已存在） */
      if (!fs.existsSync(confDir)) {
        fs.mkdirSync(confDir, { recursive: true });
      }

      const backupPath = path.join(confDir, `nginx.conf.backup.${Date.now()}`);
      const currentContent = fs.readFileSync(currentConfigPath);
      fs.writeFileSync(backupPath, currentContent);
      console.log(`已备份当前配置到: ${backupPath}`);
    }
  } catch (error) {
    console.error("备份当前nginx配置失败:", error);
  }
}

/** 复制临时配置文件到nginx配置目录 */
async function copyTempConfigToNginx(
  tempConfigPath: string,
  nginxWorkDir: string
): Promise<void> {
  try {
    const confDir = path.join(nginxWorkDir, "conf");
    const nginxConfigPath = path.join(confDir, "nginx.conf");

    /** 确保conf目录存在 */
    if (!fs.existsSync(confDir)) {
      fs.mkdirSync(confDir, { recursive: true });
      console.log(`已创建nginx配置目录: ${confDir}`);
    }

    const tempContent = fs.readFileSync(tempConfigPath);
    fs.writeFileSync(nginxConfigPath, tempContent);
    console.log(`已复制临时配置到: ${nginxConfigPath}`);
  } catch (error) {
    console.error("复制临时配置文件失败:", error);
    throw error;
  }
}

/** 启动nginx服务（Windows平台） - 参照start_nginx.bat */
function startNginx(
  nginxWorkDir: string,
  resolve: (value: boolean) => void
): void {
  const { exec } = require("child_process");

  console.log("正在启动nginx...");
  console.log(`切换工作目录到: ${nginxWorkDir}`);

  /** 检查nginx.exe是否存在和基本信息 */
  const nginxExePath = path.join(nginxWorkDir, "nginx.exe");
  console.log("检查nginx.exe路径:", nginxExePath);

  if (!fs.existsSync(nginxExePath)) {
    console.error("❌ nginx.exe文件不存在:", nginxExePath);
    console.error("请检查nginx工作根目录配置是否正确");
    resolve(false);
    return;
  }

  console.log("✅ nginx.exe文件存在");

  /** 创建临时配置文件路径 */
  const tempConfPath = path.join(nginxWorkDir, "temp_nginx.conf");
  const startCommand = `"${nginxExePath}" -c "${tempConfPath}"`;

  /** 检查nginx配置文件是否存在 */
  const nginxConfPath = path.join(nginxWorkDir, "conf", "nginx.conf");
  console.log("检查nginx配置文件:", nginxConfPath);

  if (!fs.existsSync(nginxConfPath)) {
    console.error("❌ nginx.conf文件不存在:", nginxConfPath);
    console.error("nginx配置文件缺失，可能导致启动失败");
    resolve(false);
    return;
  }

  /** 检查nginx配置文件的语法 */
  console.log("检查nginx配置文件语法...");

  exec(
    `"${nginxExePath}" -t -c "${nginxConfPath}"`,
    (testError: any, testStdout: any, testStderr: any) => {
      if (testError) {
        console.error("❌ nginx配置文件语法检查失败:", testError);
        console.error("配置测试输出:", testStdout);
        console.error("配置测试错误:", testStderr);
        console.error("请检查nginx.conf文件语法，可能存在错误");
        resolve(false);
        return;
      } else {
        console.log("✅ nginx配置文件语法检查通过");
        console.log("开始执行启动命令:", startCommand);

        exec(startCommand, { cwd: nginxWorkDir }, (startError: any, stdout: any, stderr: any) => {
    if (startError) {
      console.error("❌ 启动nginx失败:", startError);
      console.error("启动命令:", startCommand);
      console.error("stdout:", stdout);
      console.error("stderr:", stderr);
      console.error("工作目录:", nginxWorkDir);
      console.error("退出码:", startError.code);

      /** 检查nginx.exe是否真的不存在 */
      if (!fs.existsSync(nginxExePath)) {
        console.error("nginx.exe文件在启动过程中丢失或无法访问");
      }

      /** 启动失败时也要删除临时文件 */
      try {
        if (fs.existsSync(tempConfPath)) {
          fs.unlinkSync(tempConfPath);
          console.log("临时配置文件已删除:", tempConfPath);
        }
      } catch (cleanupError) {
        console.error("删除临时配置文件失败:", cleanupError);
      }

      resolve(false);
    } else {
      console.log("✅ nginx启动命令已执行，等待进程启动...");

      /** 增加等待时间到2秒，并多次检查 */
      let checkCount = 0;
      const maxChecks = 8; /** 2秒 * 8 = 16秒 */

      const checkNginxProcess = () => {
        checkCount++;
        console.log(`检查nginx进程状态... (第${checkCount}次)`);

        exec(
          `tasklist /FI "IMAGENAME eq nginx.exe" 2>NUL | find /I /N "nginx.exe"`,
          (checkError: any, checkStdout: any) => {
            const isRunning = !checkError && checkStdout.includes("nginx.exe");

            if (isRunning) {
              console.log("✅ nginx启动成功，进程已运行");
              /** 启动成功后删除临时配置文件，因为nginx已经加载到内存中 */
              try {
                if (fs.existsSync(tempConfPath)) {
                  fs.unlinkSync(tempConfPath);
                  console.log("临时配置文件已删除:", tempConfPath);
                }
              } catch (cleanupError) {
                console.error("删除临时配置文件失败:", cleanupError);
              }
              resolve(true);
            } else if (checkCount < maxChecks) {
              /** 继续检查 */
              setTimeout(checkNginxProcess, 250);
            } else {
              console.error("❌ nginx启动命令执行完成，但未检测到进程");
              console.error("可能的原因:");
              console.error("1. nginx.exe存在但无法启动（权限问题或依赖缺失）");
              console.error("2. nginx配置文件有语法错误");
              console.error("3. nginx端口被占用");
              console.error("4. Windows防火墙阻止");

              /** 尝试获取更多诊断信息 */
              exec(
                'netstat -an | find "80" || netstat -an | find "443"',
                (netstatError: any, netstatStdout: any) => {
                  if (netstatStdout) {
                    console.error("端口80/443占用情况:", netstatStdout);
                  }
                }
              );

              /** 启动失败时也要删除临时文件 */
              try {
                if (fs.existsSync(tempConfPath)) {
                  fs.unlinkSync(tempConfPath);
                  console.log("临时配置文件已删除:", tempConfPath);
                }
              } catch (cleanupError) {
                console.error("删除临时配置文件失败:", cleanupError);
              }

              resolve(false);
            }
          }
        );
      };

      /** 首次检查延迟500ms */
      setTimeout(checkNginxProcess, 500);
    }
  });
}

/** 重启nginx服务 */
async function restartNginx(nginxWorkDir: string): Promise<boolean> {
  try {
    console.log("正在重启nginx服务...");
    console.log("nginx工作目录:", nginxWorkDir);

    /** 根据不同平台执行不同的命令 */
    if (process.platform === "win32") {
      /** Windows平台 - 参照start_nginx.bat的流程 */
      const { exec } = require("child_process");

      return new Promise((resolve) => {
        /** 第一步：检查nginx是否已经在运行 */
        console.log("检查nginx运行状态...");
        exec(
          `tasklist /FI "IMAGENAME eq nginx.exe" 2>NUL | find /I /N "nginx.exe"`,
          (checkError: any, stdout: any) => {
            const isRunning = !checkError && stdout.includes("nginx.exe");

            if (isRunning) {
              console.log("✅ nginx已在运行，正在停止...");
              /** 强制停止nginx进程 */
              exec(
                `taskkill /F /IM nginx.exe`,
                (killError: any, killStdout: any, killStderr: any) => {
                  if (killError) {
                    console.error("❌ 停止nginx进程失败:", killError);
                    console.error("停止命令输出:", killStdout);
                    console.error("停止命令错误:", killStderr);
                    console.log("继续尝试启动nginx...");
                  } else {
                    console.log("✅ nginx进程已停止");
                  }

                  /** 等待2秒确保进程完全停止 */
                  console.log("等待进程完全停止...");
                  setTimeout(() => {
                    console.log("开始启动nginx...");
                    startNginx(nginxWorkDir, resolve);
                  }, 2000);
                }
              );
            } else {
              console.log("ℹ️ nginx未运行，准备启动...");
              /** 直接启动，无需等待 */
              startNginx(nginxWorkDir, resolve);
            }
          }
        );
      });
    } else {
      /** Unix/Linux/Mac平台 - 参照Windows流程：先停止再启动 */
      const { exec } = require("child_process");

      return new Promise((resolve) => {
        console.log("正在停止nginx服务...");

        /** 尝试多种停止命令 */
        const stopCommands = [
          "sudo systemctl stop nginx",
          "sudo service nginx stop",
          "sudo /etc/init.d/nginx stop",
          "nginx -s stop",
          "pkill -9 nginx",
        ];

        let stopCommandIndex = 0;

        const tryStopCommand = () => {
          if (stopCommandIndex >= stopCommands.length) {
            console.log("所有停止命令都失败了，尝试直接启动...");
            tryStartNginx();
            return;
          }

          const command = stopCommands[stopCommandIndex++];
          console.log(`尝试停止: ${command}`);

          exec(command, (error: any) => {
            if (error) {
              console.log(`停止命令失败: ${command}`);
              tryStopCommand();
            } else {
              console.log("nginx服务已停止");
              /** 等待2秒确保进程完全停止 */
              console.log("等待进程完全停止...");
              setTimeout(tryStartNginx, 2000);
            }
          });
        };

        const tryStartNginx = () => {
          console.log("正在启动nginx服务...");

          /** 尝试多种启动命令 */
          const startCommands = [
            "sudo systemctl start nginx",
            "sudo service nginx start",
            "sudo /etc/init.d/nginx start",
            `${nginxWorkDir}/nginx`,
            "nginx",
          ];

          let startCommandIndex = 0;

          const tryNextStartCommand = () => {
            if (startCommandIndex >= startCommands.length) {
              console.error("所有nginx启动命令都失败了");
              resolve(false);
              return;
            }

            const command = startCommands[startCommandIndex++];
            console.log(`尝试启动: ${command}`);

            exec(command, (error: any) => {
              if (error) {
                console.log(`启动命令失败: ${command}`);
                tryNextStartCommand();
              } else {
                console.log("nginx重启成功");
                console.log("nginx工作目录:", nginxWorkDir);
                resolve(true);
              }
            });
          };

          tryNextStartCommand();
        };

        tryStopCommand();
      });
    }
  } catch (error) {
    console.error("重启nginx服务失败:", error);
    return false;
  }
}

/** 检查路径是否包含nginx配置文件 */
export function hasNginxConfigs(configPath: string): boolean {
  try {
    if (!fs.existsSync(configPath)) {
      return false;
    }

    const files = fs.readdirSync(configPath);
    return files.some(
      (file) =>
        (file.endsWith(".conf") || file.endsWith(".nginx")) &&
        !file.startsWith(".")
    );
  } catch (error) {
    return false;
  }
}

/** 格式化文件大小 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
}

/** 获取nginx配置的基本信息 */
export function getNginxConfigInfo(configPath: string):
  | {
      totalConfigs: number;
      totalSize: number;
      lastModified?: Date;
    }
  | undefined {
  try {
    const configs = getNginxConfigs(configPath);

    if (configs.length === 0) {
      return undefined;
    }

    const totalSize = configs.reduce(
      (sum, config) => sum + (config.size || 0),
      0
    );
    const lastModified =
      configs.length > 0 ? configs[0].lastModified : undefined;

    return {
      totalConfigs: configs.length,
      totalSize,
      lastModified,
    };
  } catch (error) {
    console.error("获取nginx配置信息失败:", error);
    return undefined;
  }
}
