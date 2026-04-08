import { spawn } from "node:child_process";
import {
  FileSystemAdapter,
  Notice,
  Platform,
  Plugin
} from "obsidian";

export default class TerminalPlugin extends Plugin {
  async onload(): Promise<void> {
    this.addRibbonIcon("terminal", "Open terminal", () => {
      this.openDefaultTerminal();
    });
  }

  onunload(): void {}

  private openDefaultTerminal(): void {
    const vaultPath = this.getVaultPath();

    if (Platform.isWin) {
      this.openWindowsTerminal(vaultPath);
      return;
    }

    if (Platform.isMacOS) {
      this.spawnTerminal("open", ["-a", "Terminal", vaultPath], vaultPath);
      return;
    }

    if (Platform.isLinux) {
      this.spawnTerminal("x-terminal-emulator", [], vaultPath);
      return;
    }

    new Notice("Terminal launch is not supported on this platform.");
  }

  private getVaultPath(): string {
    const adapter = this.app.vault.adapter;
    if (adapter instanceof FileSystemAdapter) {
      return adapter.getBasePath();
    }

    throw new Error("This plugin requires a filesystem-backed vault.");
  }

  private spawnTerminal(
    command: string,
    args: string[],
    cwd: string,
    onError?: (error: Error) => void
  ): void {
    const childProcess = spawn(command, args, {
      cwd,
      detached: true,
      stdio: "ignore"
    });

    childProcess.on("error", (error: Error) => {
      if (onError) {
        onError(error);
        return;
      }

      new Notice(`Failed to open terminal: ${error.message}.`);
    });

    childProcess.unref();
  }

  private openWindowsTerminal(vaultPath: string): void {
    this.spawnTerminal("wt.exe", ["-d", vaultPath], vaultPath, () => {
      this.spawnTerminal("cmd.exe", ["/c", "start", ""], vaultPath);
    });
  }
}
