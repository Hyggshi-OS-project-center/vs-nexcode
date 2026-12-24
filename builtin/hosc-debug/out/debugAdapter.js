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
exports.HOSCDebugSession = void 0;
const debugadapter_1 = require("@vscode/debugadapter");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const findTool_1 = require("./findTool");
const child_process_1 = require("child_process");
// Mã màu ANSI cho Debug Console (VS Code render được escape code chuẩn)
const Color = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    cyan: '\x1b[36m',
    gray: '\x1b[90m',
    bold: '\x1b[1m'
};
function colorize(text, color) {
    return `${color}${text}${Color.reset}`;
}
class HOSCDebugSession extends debugadapter_1.LoggingDebugSession {
    constructor() {
        super();
        this.breakpointsByFile = new Map();
        this.isRunning = false;
        this.programPath = '';
        this.variableHandles = new debugadapter_1.Handles();
        this.hoscExecutable = '';
        this.frameworkExecutable = '';
        this.workingDir = '';
        this.allowFiles = false;
        this.setDebuggerLinesStartAt1(true);
        this.setDebuggerColumnsStartAt1(false);
    }
    initializeRequest(response, args) {
        response.body = response.body || {};
        response.body.supportsConfigurationDoneRequest = true;
        response.body.supportsEvaluateForHovers = false;
        response.body.supportsStepBack = false;
        response.body.supportsGotoTargetsRequest = false;
        response.body.supportsHitConditionalBreakpoints = false;
        response.body.supportsConditionalBreakpoints = false;
        response.body.supportsLogPoints = false;
        response.body.supportsModulesRequest = false;
        this.sendResponse(response);
        this.sendEvent(new debugadapter_1.InitializedEvent());
    }
    launchRequest(response, args) {
        this.programPath = args.program;
        this.workingDir = args.cwd || path.dirname(this.programPath);
        this.allowFiles = args.allowFiles === true;
        const root = args.workspaceRoot || this.workingDir;
        this.hoscExecutable = (0, findTool_1.findTool)('hosc', root, args.hoscExecutable);
        this.frameworkExecutable = (0, findTool_1.findTool)('hosc_framework', root, args.frameworkExecutable);
        if (!this.programPath) {
            response.success = false;
            response.message = colorize('Program path is required', Color.red);
            this.sendResponse(response);
            return;
        }
        if (!fs.existsSync(this.programPath)) {
            response.success = false;
            response.message = colorize(`Program not found: ${this.programPath}`, Color.red);
            this.sendResponse(response);
            return;
        }
        this.sendResponse(response);
        this.runProgram();
    }
    disconnectRequest(response, args) {
        this.terminateDebugSession();
        this.sendResponse(response);
    }
    setBreakPointsRequest(response, args) {
        const filePath = args.source.path;
        const clientLines = args.lines || [];
        const actualBreakpoints = clientLines.map((line) => {
            const bp = new debugadapter_1.Breakpoint(false, line);
            return bp;
        });
        this.breakpointsByFile.set(filePath, actualBreakpoints);
        this.sendEvent(new debugadapter_1.OutputEvent(colorize(`Breakpoints are not supported in ${path.basename(filePath)}\n`, Color.yellow), 'console'));
        response.body = {
            breakpoints: actualBreakpoints
        };
        this.sendResponse(response);
    }
    threadsRequest(response) {
        response.body = {
            threads: [
                new debugadapter_1.Thread(HOSCDebugSession.THREAD_ID, "HOSC Thread")
            ]
        };
        this.sendResponse(response);
    }
    stackTraceRequest(response, args) {
        const startFrame = typeof args.startFrame === 'number' ? args.startFrame : 0;
        const maxLevels = typeof args.levels === 'number' ? args.levels : 100;
        const stackFrames = [
            new debugadapter_1.StackFrame(0, 'main', new debugadapter_1.Source(path.basename(this.programPath), this.programPath), 1, 1)
        ];
        response.body = {
            stackFrames: stackFrames.slice(startFrame, startFrame + maxLevels),
            totalFrames: stackFrames.length
        };
        this.sendResponse(response);
    }
    scopesRequest(response, args) {
        const scopes = [
            new debugadapter_1.Scope("Locals", this.variableHandles.create("locals"), false),
            new debugadapter_1.Scope("Globals", this.variableHandles.create("globals"), true)
        ];
        response.body = {
            scopes: scopes
        };
        this.sendResponse(response);
    }
    variablesRequest(response, args) {
        const variables = [];
        response.body = {
            variables: variables
        };
        this.sendResponse(response);
    }
    continueRequest(response, args) {
        response.body = {
            allThreadsContinued: false
        };
        this.sendResponse(response);
    }
    nextRequest(response, args) {
        this.sendResponse(response);
    }
    stepInRequest(response, args) {
        this.sendResponse(response);
    }
    stepOutRequest(response, args) {
        this.sendResponse(response);
    }
    pauseRequest(response, args) {
        this.sendResponse(response);
    }
    evaluateRequest(response, args) {
        response.body = {
            result: 'undefined',
            variablesReference: 0
        };
        this.sendResponse(response);
    }
    runProgram() {
        this.isRunning = true;
        // Let the compiler decide: H003 means this is a framework GUI script.
        (0, child_process_1.execFile)(this.hoscExecutable, ['check', this.programPath], { cwd: this.workingDir, timeout: 10000 }, (_error, stdout, stderr) => {
            if (!this.isRunning) {
                return;
            }
            const isFramework = /\bH003\b/.test(`${stdout}${stderr}`);
            this.spawnRunner(isFramework ? this.frameworkExecutable : this.hoscExecutable);
        });
    }
    spawnRunner(runner) {
        const runnerArgs = ['run', this.programPath];
        if (this.allowFiles && runner === this.hoscExecutable)
            runnerArgs.push('--allow-files');
        this.sendEvent(new debugadapter_1.OutputEvent(colorize(`▶ ${runner} ${runnerArgs.join(' ')}\n`, Color.cyan), 'console'));
        this.childProcess = (0, child_process_1.spawn)(runner, runnerArgs, {
            cwd: this.workingDir
        });
        this.childProcess.stdout.on('data', (data) => {
            this.sendEvent(new debugadapter_1.OutputEvent(data.toString(), 'stdout'));
        });
        this.childProcess.stderr.on('data', (data) => {
            this.sendEvent(new debugadapter_1.OutputEvent(colorize(data.toString(), Color.red), 'stderr'));
        });
        this.childProcess.on('error', (err) => {
            this.sendEvent(new debugadapter_1.OutputEvent(colorize(`✖ Failed to start ${runner}: ${err.message}\n`, Color.red), 'console'));
            this.sendEvent(new debugadapter_1.TerminatedEvent());
            this.isRunning = false;
        });
        this.childProcess.on('close', (code) => {
            const msg = code === 0
                ? colorize(`✔ Program exited with code 0\n`, Color.green)
                : colorize(`✖ Program exited with code ${code}\n`, Color.red);
            this.sendEvent(new debugadapter_1.OutputEvent(msg, 'console'));
            this.sendEvent(new debugadapter_1.TerminatedEvent());
            this.isRunning = false;
        });
    }
    terminateDebugSession() {
        this.isRunning = false;
        if (this.childProcess && !this.childProcess.killed) {
            this.childProcess.kill();
        }
    }
}
exports.HOSCDebugSession = HOSCDebugSession;
HOSCDebugSession.THREAD_ID = 1;
// Entry point: VS Code chạy file này như 1 process riêng (stdin/stdout làm kênh giao tiếp DAP).
// Không có dòng này thì adapter compile được nhưng không bao giờ chạy.
HOSCDebugSession.run(HOSCDebugSession);
//# sourceMappingURL=debugAdapter.js.map