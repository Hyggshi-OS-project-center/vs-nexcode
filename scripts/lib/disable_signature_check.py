#!/usr/bin/env python3
"""Default extensions.verifySignature to off. Usage: disable_signature_check.py <vscode dir>
The verifier only accepts the Microsoft Marketplace setup; NexCode installs from Open VSX."""
import re
import sys
from pathlib import Path

path = Path(sys.argv[1]) / "src/vs/workbench/contrib/extensions/browser/extensions.contribution.ts"
text, count = re.subn(r"(\[VerifyExtensionSignatureConfigKey\]: \{[^}]*?default: )true",
                      r"\1false", path.read_bytes().decode("utf-8"))
if count != 1:
    sys.exit(f"{path}: verifySignature default not found, upstream changed")
path.write_bytes(text.encode("utf-8"))
# The install runs in the shared process, which never sees the default above and falls back to true.
service = Path(sys.argv[1]) / "src/vs/platform/extensionManagement/node/extensionManagementService.ts"
code = service.read_bytes().decode("utf-8")
old = "verifySignature = isBoolean(value) ? value : true;"
if code.count(old) != 1:
    sys.exit(f"{service}: signature fallback not found, upstream changed")
service.write_bytes(code.replace(old, "verifySignature = isBoolean(value) ? value : false;").encode("utf-8"))
print("   extension signature check is off by default")
