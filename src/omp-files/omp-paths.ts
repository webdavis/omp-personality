import type { CONFIG_DIR_NAME, getAgentDir } from "@oh-my-pi/pi-utils";

export interface OmpPaths {
  readonly CONFIG_DIR_NAME: typeof CONFIG_DIR_NAME;
  readonly getAgentDir: typeof getAgentDir;
}
