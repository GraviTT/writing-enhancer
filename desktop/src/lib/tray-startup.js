"use strict";

const { isInside, samePath } = require("./install-shortcuts");

const LOGIN_ARG = "--startup-tray";
const LOGIN_NAME = "글 강화기";

// 개발용 Electron·검수용 실행·압축 파일의 임시 실행 경로는 Windows 시작 항목에 남기지 않는다.
function ensureLoginStart({ app, platform, execPath, temporaryDirectory, testMode = false }) {
  if (platform !== "win32" || !app.isPackaged || testMode || isInside(temporaryDirectory, execPath)) return;
  // Electron 37은 path와 args를 그대로 이어 Run 키에 기록한다. '글 강화기.exe'를 한 경로로 유지한다.
  const options = { path: '"' + execPath + '"', args: [LOGIN_ARG] };
  const current = app.getLoginItemSettings(options);
  if (current.openAtLogin) return;
  // 작업 관리자에서 끈 항목도 launchItems에 남는다. 다음 실행에서 임의로 켜지 않는다.
  if (current.launchItems.some(item => samePath(item.path, execPath) && item.enabled === false)) return;
  app.setLoginItemSettings({ ...options, name: LOGIN_NAME, openAtLogin: true });
}

module.exports = { ensureLoginStart, LOGIN_ARG };
