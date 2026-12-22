#!/usr/bin/env python3
"""Keep the Copilot packages out of the build and the About dialog. Usage: remove_copilot.py <vscode dir>
The packages stay installed, because compiling needs their types."""
import re
import sys
from pathlib import Path

VS = Path(sys.argv[1])


def edit(rel: str, pattern: str, replacement: str) -> None:
    path = VS / rel
    text, count = re.subn(pattern, lambda m: replacement.replace("\\0", m.group(0)),
                          path.read_bytes().decode("utf-8"))
    if count != 1:
        sys.exit(f"{rel}: expected 1 match for {pattern!r}, got {count}; upstream changed")
    path.write_bytes(text.encode("utf-8"))


edit("build/gulpfile.vscode.ts",
     re.escape(".pipe(filter(getCopilotExcludeFilter(platform, arch), { dot: true }))"),
     ".pipe(filter(['**', '!**/node_modules/@github/copilot*/**', "
     "'!**/node_modules/@microsoft/copilot-sdk*/**'], { dot: true }))\n\t\t\t\\0")

DIALOG = "src/vs/platform/dialogs/electron-browser/dialog.ts"
edit(DIALOG, r"function formatCopilotVersion\([^\n]*\r?\n[^\n]*\r?\n\}\r?\n\r?\n", "")
edit(DIALOG, r"\tconst copilotRuntimeVersion = [^\n]*\n\tconst copilotSdkVersion = [^\n]*\n\r?\n", "")
edit(DIALOG, re.escape(r"\n@github/copilot: {8}\n@microsoft/copilot-sdk: {9}\nOS: {10}"), r"\nOS: {8}")
edit(DIALOG, r"\t\t\tcopilotRuntimeVersion,\r?\n\t\t\tcopilotSdkVersion,\r?\n", "")
# Always report chat as hidden, whatever the user settings or an earlier sign-in say.
edit("src/vs/workbench/services/chat/common/chatEntitlementService.ts",
     r"if \(this\._forceHidden \|\| this\.configurationService\.getValue\(ChatAIDisabledSettingId\) === true\)",
     "if (this._forceHidden || this.configurationService.getValue(ChatAIDisabledSettingId) !== 'nexcode-never')")
print("   Copilot removed from packaging and About dialog")
