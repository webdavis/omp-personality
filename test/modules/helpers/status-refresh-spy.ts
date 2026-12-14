import type { StatusRefresh } from "../../../src/omp-ui/status-refresh.ts";

export class StatusRefreshSpy implements StatusRefresh {
  refreshes = 0;

  async refresh(): Promise<void> {
    this.refreshes++;
  }
}
