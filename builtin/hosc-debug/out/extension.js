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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const languageFeatures_1 = require("./languageFeatures");
function activate(context) {
    console.log('HOSC Debug extension is now active');
    // Register language features: completion, hover, diagnostics,
    // go-to-definition, outline, semantic highlighting, formatting.
    (0, languageFeatures_1.registerLanguageFeatures)(context);
    // Register the debug configuration provider
    const provider = vscode.debug.registerDebugConfigurationProvider('hosc', {
        provideDebugConfigurations(folder) {
            return [
                {
                    type: 'hosc',
                    request: 'launch',
                    name: 'Debug HOSC Program',
                    program: '${workspaceFolder}/${fileBasenameNoExtension}.hosc',
                    stopOnEntry: false,
                    allowFiles: false
                }
            ];
        },
        resolveDebugConfiguration(folder, config, token) {
            // If launch.json is missing or empty, provide default configuration
            if (!config.type && !config.request && !config.name) {
                const editor = vscode.window.activeTextEditor;
                if (editor && editor.document.languageId === 'hosc') {
                    return {
                        type: 'hosc',
                        request: 'launch',
                        name: 'Debug HOSC Program',
                        program: '${file}',
                        stopOnEntry: false,
                        allowFiles: false
                    };
                }
            }
            // Ensure program path is set
            if (!config.program) {
                config.program = '${workspaceFolder}/${fileBasenameNoExtension}.hosc';
            }
            const settings = vscode.workspace.getConfiguration('hosc', folder?.uri);
            config.workspaceRoot = folder?.uri.fsPath;
            config.hoscExecutable || (config.hoscExecutable = settings.get('executablePath'));
            config.frameworkExecutable || (config.frameworkExecutable = settings.get('frameworkPath'));
            return config;
        }
    });
    context.subscriptions.push(provider);
}
function deactivate() {
    console.log('HOSC Debug extension is now deactivated');
}
//# sourceMappingURL=extension.js.map