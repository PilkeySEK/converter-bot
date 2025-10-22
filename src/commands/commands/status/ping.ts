import { SlashCommandBuilder } from "discord.js";
import { Command } from "../../command";

export default {
    command: new Command(
        new SlashCommandBuilder()
            .setName("ping")
            .setDescription("pong!"),
        async (interaction) => {
            interaction.reply(`Pong! \`${Date.now() - interaction.createdTimestamp} ms\``);
        }
    )
}