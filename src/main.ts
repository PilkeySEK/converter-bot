import { Client, Events, GatewayIntentBits } from "discord.js";
import * as config from "../config.json";
import { CommandManager } from "./commands/manager";

const client = new Client({intents: [GatewayIntentBits.Guilds]});

const cmdManager = await CommandManager.create();

client.on(Events.ClientReady, (client) => {
    console.log(`Ready as ${client.user.tag}`);
});

client.on(Events.InteractionCreate, (interaction) => {
    if(interaction.isChatInputCommand()) {
        cmdManager.executeCommand(interaction);
        return;
    }
});

client.login(config.token);