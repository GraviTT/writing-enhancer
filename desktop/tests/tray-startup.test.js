"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { ensureLoginStart, LOGIN_ARG } = require("../src/lib/tray-startup");

function fixture(state = {}, overrides = {}) {
  const writes = [], reads = [];
  const app = { isPackaged: true, getLoginItemSettings(options) {
    reads.push(options); return { openAtLogin: false, launchItems: [], ...state };
  }, setLoginItemSettings(options) { writes.push(options); } };
  const execPath = path.resolve("installed", "글 강화기.exe");
  ensureLoginStart({ platform: "win32", execPath, temporaryDirectory: path.resolve("temp"), app, ...overrides });
  return { reads, writes, execPath };
}

test("설치본의 실제 실행 경로와 트레이 인자로 로그인 시작 항목 한 개를 등록한다", () => {
  const {reads, writes, execPath} = fixture();
  assert.deepEqual(reads, [{path:'"' + execPath + '"', args:[LOGIN_ARG]}]);
  assert.deepEqual(writes, [{path:'"' + execPath + '"', args:[LOGIN_ARG], name:"글 강화기", openAtLogin:true}]);
});

test("이미 등록했거나 사용자가 Windows에서 끈 시작 항목은 다시 쓰지 않는다", () => {
  assert.deepEqual(fixture({openAtLogin:true}).writes, []);
  assert.deepEqual(fixture({launchItems:[{path:path.resolve("installed","글 강화기.exe"), enabled:false}]}).writes, []);
});

test("개발·검수·임시 압축 해제·다른 OS는 로그인 시작 항목을 조회하거나 쓰지 않는다", () => {
  for (const options of [{app:{isPackaged:false}}, {testMode:true}, {execPath:path.resolve("temp","x","app.exe")}, {platform:"linux"}]) {
    const {reads,writes} = fixture({},options);
    assert.deepEqual([reads,writes], [[],[]]);
  }
});
