import { CommandInteraction, InteractionContextType, MessageFlags, ReactionUserManager, REST, RESTPostAPIChatInputApplicationCommandsJSONBody, Routes } from "discord.js";
import { Command } from "./command";
import * as fs from "node:fs";
import * as path from "node:path";
import * as config from "../../config.json";

export class CommandManager {
    private commands: Command[];
    private constructor() {
        this.commands = [];
    }

    public static async create(): Promise<CommandManager> {
        const finder = new CommandManager();
        await finder.findAll();
        return finder;
    }

    private async findAll() {
        const thisPath = path.join(import.meta.dirname, "commands");
        const cmdFolders = fs.readdirSync(thisPath).filter(file => fs.lstatSync(path.join(thisPath, file)).isDirectory());
        for(const elem of cmdFolders) {
            const cmdFiles = fs.readdirSync(path.join(thisPath, elem)).filter(file => fs.lstatSync(path.join(thisPath, elem, file)).isFile() && file.endsWith(".ts"));
            for(const cmdFile of cmdFiles) {
                const exports = (await import(path.join(thisPath, elem, cmdFile))).default;
                if(!('command' in exports)) continue;
                if(!(exports.command instanceof Command)) continue;
                (exports.command as Command).data.setContexts(InteractionContextType.BotDM, InteractionContextType.Guild, InteractionContextType.PrivateChannel);
                this.commands.push(exports.command);
            }
        }
    }

    public async registerAll(silent: boolean = false) {
        const rest = new REST().setToken(config.token);
        try {
            if(!silent) console.log(`Started refreshing ${this.commands.length} appplication (/) commands.`);
            const dataCommands: RESTPostAPIChatInputApplicationCommandsJSONBody[] = [];
            this.commands.forEach(command => {
                dataCommands.push(command.data.toJSON());
            });
            console.log(this.commands);
            const data: unknown[] = (await rest.put(Routes.applicationCommands(config.client_id), { body: dataCommands })) as unknown[];
            console.log(data);
            if(!silent) console.log(`Finished reloading ${data.length} application (/) commands`);
        } catch (error) {
            console.error(error);
        }
    }

    public async executeCommand(interaction: CommandInteraction): Promise<void> {
        if(!interaction.isChatInputCommand()) return;

        const command = this.commands.find(cmd => cmd.data.name === interaction.commandName);
        if(command === undefined) return;
        try {
            await command.execute(interaction);
        } catch (error) {
            console.error(error);
            if(interaction.replied || interaction.deferred) {
                await interaction.followUp({
                    content: "There was an error while executing this command :(",
                    flags: MessageFlags.Ephemeral,
                });
            } else {
                await interaction.reply({
                    content: "There was an error wile executing this command :(",
                    flags: MessageFlags.Ephemeral,
                });
            }
        }
    }
}
