"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHoscDiagnosticsOutput = parseHoscDiagnosticsOutput;
exports.toVsCodeDiagnostics = toVsCodeDiagnostics;
exports.resolveHoscExecutable = resolveHoscExecutable;
exports.runHoscCheck = runHoscCheck;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const child_process_1 = require("child_process");
const findTool_1 = require("./findTool");
const HEADER_RE = /^(.*):(\d+):(\d+):\s+(error|warning)\s+(H\d+):\s*$/;
function parseHoscDiagnosticsOutput(output) {
    const lines = output.split(/\r\n|\r|\n/);
    const diagnostics = [];
    for (let i = 0; i < lines.length; i++) {
        const m = HEADER_RE.exec(lines[i].trim());
        if (!m)
            continue;
        const [, , lineStr, colStr, severity, code] = m;
        // The message is the next non-empty line after the header.
        let j = i + 1;
        while (j < lines.length && lines[j].trim().length === 0)
            j++;
        const message = j < lines.length ? lines[j].trim() : '';
        diagnostics.push({
            line: parseInt(lineStr, 10),
            col: parseInt(colStr, 10),
            severity: severity,
            code,
            message,
        });
    }
    return diagnostics;
}
function toVsCodeDiagnostics(document, hoscDiags) {
    // H003 only says "run me with hosc_framework"; it is not a mistake in the file.
    return hoscDiags.filter(d => d.code !== 'H003').map(d => {
        const line = Math.max(d.line - 1, 0);
        const col = Math.max(d.col - 1, 0);
        const lineText = line < document.lineCount ? document.lineAt(line).text : '';
        const endCol = Math.max(col + 1, Math.min(col + 1, lineText.length || col + 1));
        const range = new vscode.Range(line, col, line, Math.max(endCol, col + 1));
        const diag = new vscode.Diagnostic(range, d.message || `${d.code}`, d.severity === 'warning' ? vscode.DiagnosticSeverity.Warning : vscode.DiagnosticSeverity.Error);
        diag.code = d.code;
        diag.source = 'hosc';
        return diag;
    });
}
/** Path to the `hosc` executable used for diagnostics. */
function resolveHoscExecutable(document) {
    const folder = vscode.workspace.getWorkspaceFolder(document.uri);
    const folderPath = folder?.uri.fsPath;
    const config = vscode.workspace.getConfiguration('hosc', document.uri);
    const root = folderPath || path.dirname(document.uri.fsPath);
    return (0, findTool_1.findTool)('hosc', root, config.get('executablePath'));
}
function runHoscCheck(executable, filePath, cwd) {
    return new Promise(resolve => {
        (0, child_process_1.execFile)(executable, ['check', filePath], { cwd, timeout: 10000 }, (error, stdout, stderr) => {
            if (error && error.code === 'ENOENT') {
                resolve({ output: '', failed: true });
                return;
            }
            resolve({ output: `${stdout}\n${stderr}`, failed: false });
        });
    });
}
//# sourceMappingURL=hoscCompiler.js.map