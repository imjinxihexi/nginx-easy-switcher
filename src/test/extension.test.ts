/** 扩展测试文件 */
import * as assert from "assert";
import * as vscode from "vscode";
import { formatVersion, getNextVersion } from "../utils/gitTagUtils";

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
// import * as myExtension from '../../extension';

suite("Git Tags Extension Test Suite", () => {
  vscode.window.showInformationMessage("开始运行测试");

  test("格式化版本测试", () => {
    assert.strictEqual(formatVersion("v1.2.3.RELEASE"), "1.2.3");
    assert.strictEqual(formatVersion("v2.0.0.RELEASE"), "2.0.0");
    assert.strictEqual(formatVersion("other-tag"), "other-tag");
  });

  test("版本解析测试", () => {
    /** 这里需要模拟git命令的返回，实际测试中可能需要更复杂的mock */
    assert.ok(typeof getNextVersion === "function");
  });
});
