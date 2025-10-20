/** Git标签管理工具，获取所有tag并生成最新的tag版本号 */
import { execSync } from "child_process";
import * as path from "path";
import * as fs from "fs";

/** 项目配置类型 */
export type TProjectConfig = {
  name: string;
  path: string;
  url?: string /** 可选的打包地址URL */;
  alias?: string;
};

/** 标签信息类型 */
export type TTagInfo = {
  projectName: string;
  projectPath: string;
  allTags: string[];
  formattedTags: string[];
  latestVersion: string;
  nextVersion: string;
  hasMore: boolean;
};

/** 获取所有git标签 */
export function getAllTags(repoPath: string): string[] {
  try {
    const output = execSync("git tag --sort=-version:refname", {
      encoding: "utf8",
      cwd: repoPath,
      timeout: 5000,
    });
    return output
      .trim()
      .split("\n")
      .filter((tag) => tag.trim() !== "");
  } catch (error) {
    return [];
  }
}

/** 将标签格式转换为简洁版本 */
export function formatVersion(tag: string): string {
  const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)\.RELEASE$/);
  if (match) {
    return `${match[1]}.${match[2]}.${match[3]}`;
  }
  return tag;
}

/** 解析版本号并生成下一个版本 */
export function getNextVersion(repoPath: string): string {
  const tags = getAllTags(repoPath);

  if (tags.length === 0) {
    return "1.0.0";
  }

  /** 找到最新的版本号格式的标签 */
  for (const tag of tags) {
    const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)\.RELEASE$/);
    if (match) {
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      const patch = parseInt(match[3], 10);

      return `${major}.${minor}.${patch + 1}`;
    }
  }

  return "1.0.0";
}

/** 获取当前git仓库名称 */
export function getRepoName(repoPath: string): string {
  try {
    const output = execSync("git config --get remote.origin.url", {
      encoding: "utf8",
      cwd: repoPath,
      timeout: 5000,
    });
    const repoUrl = output.trim();
    const repoName = repoUrl.split("/").pop()?.replace(".git", "") || "";
    return repoName;
  } catch (error) {
    /** 如果获取不到远程仓库名，使用文件夹名 */
    return path.basename(repoPath);
  }
}

/** 检查路径是否为git仓库 */
export function isGitRepository(repoPath: string): boolean {
  try {
    const gitPath = path.join(repoPath, ".git");
    return fs.existsSync(gitPath);
  } catch (error) {
    return false;
  }
}

/** 获取项目的标签信息 */
export function getProjectTagInfo(projectPath: string): TTagInfo | undefined {
  if (!fs.existsSync(projectPath) || !isGitRepository(projectPath)) {
    return undefined;
  }

  const allTags = getAllTags(projectPath);
  const formattedTags = allTags.map(formatVersion);
  const latestVersion = allTags.length > 0 ? formatVersion(allTags[0]) : "";
  const nextVersion = getNextVersion(projectPath);
  const projectName = getRepoName(projectPath);
  const hasMore = formattedTags.length > 5;

  return {
    projectName,
    projectPath,
    allTags,
    formattedTags,
    latestVersion,
    nextVersion,
    hasMore,
  };
}
