"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => TerminalPlugin
});
module.exports = __toCommonJS(main_exports);
var import_node_child_process = require("node:child_process");
var import_obsidian = require("obsidian");
var TerminalPlugin = class extends import_obsidian.Plugin {
  async onload() {
    this.addRibbonIcon("terminal", "Open terminal", () => {
      this.openDefaultTerminal();
    });
  }
  onunload() {
  }
  openDefaultTerminal() {
    const vaultPath = this.getVaultPath();
    if (import_obsidian.Platform.isWin) {
      this.openWindowsTerminal(vaultPath);
      return;
    }
    if (import_obsidian.Platform.isMacOS) {
      this.spawnTerminal("open", ["-a", "Terminal", vaultPath], vaultPath);
      return;
    }
    if (import_obsidian.Platform.isLinux) {
      this.spawnTerminal("x-terminal-emulator", [], vaultPath);
      return;
    }
    new import_obsidian.Notice("Terminal launch is not supported on this platform.");
  }
  getVaultPath() {
    const adapter = this.app.vault.adapter;
    if (adapter instanceof import_obsidian.FileSystemAdapter) {
      return adapter.getBasePath();
    }
    throw new Error("This plugin requires a filesystem-backed vault.");
  }
  spawnTerminal(command, args, cwd, onError) {
    const childProcess = (0, import_node_child_process.spawn)(command, args, {
      cwd,
      detached: true,
      stdio: "ignore"
    });
    childProcess.on("error", (error) => {
      if (onError) {
        onError(error);
        return;
      }
      new import_obsidian.Notice(`Failed to open terminal: ${error.message}.`);
    });
    childProcess.unref();
  }
  openWindowsTerminal(vaultPath) {
    this.spawnTerminal("wt.exe", ["-d", vaultPath], vaultPath, () => {
      this.spawnTerminal("cmd.exe", ["/c", "start", ""], vaultPath);
    });
  }
};
