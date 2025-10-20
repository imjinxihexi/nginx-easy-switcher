/** Git标签管理脚本，获取所有tag并生成最新的tag版本号 */
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

/** 获取仓库路径 */
function getRepoPath() {
  const repoArg = process.argv[2];
  if (repoArg) {
    const repoPath = path.resolve(repoArg);
    if (fs.existsSync(repoPath)) {
      return repoPath;
    } else {
      console.error(`❌ 指定的仓库路径不存在: ${repoPath}`);
      process.exit(1);
    }
  }
  return process.cwd();
}

/** 获取所有git标签 */
function getAllTags(repoPath) {
  try {
    const output = execSync('git tag --sort=-version:refname', { encoding: 'utf8', cwd: repoPath });
    return output
      .trim()
      .split('\n')
      .filter((tag) => tag.trim() !== '');
  } catch (error) {
    return [];
  }
}

/** 将标签格式转换为简洁版本 */
function formatVersion(tag) {
  const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)\.RELEASE$/);
  if (match) {
    return `${match[1]}.${match[2]}.${match[3]}`;
  }
  return tag;
}

/** 解析版本号并生成下一个版本 */
function getNextVersion(repoPath) {
  const tags = getAllTags(repoPath);

  if (tags.length === 0) {
    return '1.0.0';
  }

  // 找到最新的版本号格式的标签
  for (const tag of tags) {
    const match = tag.match(/^v(\d+)\.(\d+)\.(\d+)\.RELEASE$/);
    if (match) {
      const major = parseInt(match[1], 10);
      const minor = parseInt(match[2], 10);
      const patch = parseInt(match[3], 10);

      return `${major}.${minor}.${patch + 1}`;
    }
  }

  return '1.0.0';
}

/** 获取当前git仓库名称 */
function getRepoName(repoPath) {
  try {
    const output = execSync('git config --get remote.origin.url', {
      encoding: 'utf8',
      cwd: repoPath,
    });
    const repoUrl = output.trim();
    const repoName = repoUrl.split('/').pop().replace('.git', '');
    return repoName;
  } catch (error) {
    // 如果获取不到远程仓库名，使用文件夹名
    return path.basename(repoPath);
  }
}

/** 主函数 */
function main() {
  const repoPath = getRepoPath();
  const allTags = getAllTags(repoPath);

  if (allTags.length === 0) {
    console.log('❌ 未找到任何标签');
    console.log('建议的初始版本: 1.0.0');
    return;
  }

  // 显示所有标签（格式化后）
  const formattedTags = allTags.map(formatVersion);

  // 只显示前5个标签
  const displayTags = formattedTags.slice(0, 5);
  const hasMore = formattedTags.length > 5;

  const line = displayTags.join('  ') + (hasMore ? '  ...' : '');
  console.log('   ' + line);
  console.log('📋 所有标签: ' + line);

  // 显示最新版本和下一个版本
  const latestVersion = formatVersion(allTags[0]);
  const nextVersion = getNextVersion(repoPath);

  const repoName = getRepoName(repoPath);
  console.log(`📌 当前最新版本: ${latestVersion}`);
  console.log('');

  // 突出显示建议的下一版本
  const border = '═'.repeat(50);
  console.log(`\x1b[33m╔${border}╗\x1b[0m`);
  console.log(
    `\x1b[33m║\x1b[0m\x1b[32m\x1b[1m     🚀 建议下一版本   ${repoName}: ${nextVersion}       \x1b[0m\x1b[33m║\x1b[0m`,
  );
  console.log(`\x1b[33m╚${border}╝\x1b[0m`);

  // console.log('\n💡 使用方法:');
  // console.log('   node scripts/getGitTag.js                    # 当前目录');
  // console.log('   node scripts/getGitTag.js /path/to/repo     # 指定仓库路径');
}

// 运行主函数
main();
