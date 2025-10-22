import { ChatInputCommandInteraction, CommandInteraction, SlashCommandBuilder, SlashCommandOptionsOnlyBuilder } from "discord.js";

export class Command {
    public data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
    public execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
    constructor(data: typeof this.data, execute: typeof this.execute) {
        this.data = data;
        this.execute = execute;
    }
}