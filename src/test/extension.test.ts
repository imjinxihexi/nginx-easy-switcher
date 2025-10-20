/** nginx配置切换扩展测试文件 */
import * as assert from "assert";
import * as vscode from "vscode";
import * as path from "path";
import * as fs from "fs";
import {
  getNginxConfigs,
  hasNginxConfigs,
  getNginxConfigInfo,
  formatFileSize,
  getActiveNginxConfig,
  updateConfigActiveStatus,
} from "../utils/nginxConfigUtils";

suite("Nginx Easy Switcher Extension Test Suite", () => {
  vscode.window.showInformationMessage("开始运行nginx配置切换扩展测试");

  test("nginx配置文件扫描测试", () => {
    // 创建临时测试目录
    const testDir = path.join(__dirname, "test-nginx-configs");
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }

    // 创建测试配置文件
    const configContent = `
server {
    listen 80;
    server_name localhost;
    location / {
        root /var/www/html;
        index index.html;
    }
}`;

    fs.writeFileSync(path.join(testDir, "test1.conf"), configContent);
    fs.writeFileSync(path.join(testDir, "test2.conf"), configContent);
    fs.writeFileSync(path.join(testDir, "test.nginx"), configContent);

    // 测试函数
    assert.ok(hasNginxConfigs(testDir), "应该检测到nginx配置文件");
    const configs = getNginxConfigs(testDir);
    assert.ok(configs.length >= 2, "应该获取到配置文件列表");

    const confFiles = configs.filter((c) => c.name.endsWith(".conf"));
    assert.ok(confFiles.length >= 2, "应该找到.conf文件");

    const nginxFiles = configs.filter((c) => c.name.endsWith(".nginx"));
    assert.ok(nginxFiles.length >= 1, "应该找到.nginx文件");

    // 测试配置信息
    const configInfo = getNginxConfigInfo(testDir);
    assert.ok(configInfo, "应该获取到配置信息");
    assert.ok(configInfo.totalConfigs >= 3, "应该找到至少3个配置文件");
    assert.ok(configInfo.totalSize > 0, "总大小应该大于0");

    // 测试文件大小格式化
    assert.equal(formatFileSize(1024), "1.0 KB", "文件大小格式化应该正确");

    // 测试激活配置检测
    const activeConfig = getActiveNginxConfig(testDir);
    assert.ok(activeConfig, "应该检测到激活配置");

    // 测试配置状态更新
    const updatedConfigs = updateConfigActiveStatus(configs, activeConfig!);
    const activeOnes = updatedConfigs.filter((c) => c.isActive);
    assert.ok(activeOnes.length === 1, "应该只有一个激活配置");

    // 清理测试文件
    fs.unlinkSync(path.join(testDir, "test1.conf"));
    fs.unlinkSync(path.join(testDir, "test2.conf"));
    fs.unlinkSync(path.join(testDir, "test.nginx"));
    fs.rmdirSync(testDir);
  });

  test("nginx配置工具函数测试", () => {
    // 测试文件大小格式化
    assert.equal(formatFileSize(0), "0 B", "空文件大小格式化");
    assert.equal(formatFileSize(512), "0.5 KB", "512字节格式化");
    assert.equal(formatFileSize(1536), "1.5 KB", "1536字节格式化");
  });
});
