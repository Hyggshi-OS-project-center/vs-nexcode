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
exports.findTool = findTool;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Locate a HOSC tool: the configured path, else the shallowest file with that
 * name inside the workspace, else the bare name (resolved through PATH).
 */
function findTool(name, root, configured) {
    if (configured?.trim()) {
        return path.resolve(root, configured);
    }
    const file = process.platform === 'win32' ? `${name}.exe` : name;
    let level = [root];
    for (let depth = 0; depth <= 4 && level.length; depth++) {
        const next = [];
        for (const dir of level) {
            let entries;
            try {
                entries = fs.readdirSync(dir, { withFileTypes: true });
            }
            catch {
                continue;
            }
            for (const e of entries) {
                if (e.isFile() && e.name === file) {
                    return path.join(dir, e.name);
                }
                if (e.isDirectory() && !e.name.startsWith('.') && e.name !== 'node_modules') {
                    next.push(path.join(dir, e.name));
                }
            }
        }
        level = next;
    }
    return file;
}
//# sourceMappingURL=findTool.js.map