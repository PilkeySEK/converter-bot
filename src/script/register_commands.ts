import { CommandManager } from "../commands/manager";

(await CommandManager.create()).registerAll();
