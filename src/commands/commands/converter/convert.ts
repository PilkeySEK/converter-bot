import { InteractionContextType, MessageFlags, SlashCommandBuilder } from "discord.js";
import { Command } from "../../command";
import { convert, Unit } from "../../../converterHelper";

export default {
    command: new Command(
        new SlashCommandBuilder()
            .setName("convert")
            .setDescription("Convert units!")
            .addStringOption(option =>
                option
                    .setName("value")
                    .setDescription("The number to convert. Add things such as 'in' or 'cm' to the end.")
                    .setRequired(true)
                    .setMaxLength(100)
            )
            .addStringOption(option =>
                option
                    .setName("to")
                    .setDescription("What Unit to convert to. Defaults to centimeters")
                    .setRequired(false)
                    .addChoices(
                        { name: "Inches", value: Unit.Inch },
                        { name: "Centimeters", value: Unit.Centimeter }
                    )
            ).addBooleanOption(option => 
                option
                    .setName("ephemeral")
                    .setDescription("Always reply in an ephemeral message? Defaults to false.")
                    .setRequired(false)
            ),
        async (interaction) => {
            const value = interaction.options.getString("value", true);
            const ephemeral = interaction.options.getString("ephemeral") ?? false;
            let to = interaction.options.getString("to") ?? Unit.Centimeter;
            const toUnit = parseUnit(to);
            if(toUnit === undefined) {
                interaction.reply({
                    content: `Failed to parse the Unit 'to'. This should probably be reported to the developers :(`,
                    flags: MessageFlags.Ephemeral,
                });
                return;
            }
            const from = getUnit(value);
            if(from === undefined) {
                interaction.reply({
                    content: `Failed to parse the unit given by 'value'. Use /help for a list of units.`,
                    flags: MessageFlags.Ephemeral,
                });
                return;
            }
            const converted = convert(from, toUnit, parseFloat(value));
            interaction.reply({
                content: `\`${parseFloat(value)} ${from}\` = \`${converted} ${toUnit}\``,
                flags: ephemeral ? MessageFlags.Ephemeral : undefined,
            });
        }
    ),
}

function getUnit(value: string): Unit | undefined {
    value = value.trim();
    const ignore = "0123456789,. ";
    let newValue = "";
    let visitedNonNumber = false;
    for(let i = 0; i < value.length; i++) {
        const c = value.charAt(i);
        if(!visitedNonNumber) {
            if(ignore.includes(c)) continue;
            else {
                visitedNonNumber = true;
                newValue += c;
                continue;
            }
        } else {
            if(ignore.includes(c)) return undefined;
            newValue += c;
        }
    }
    if(newValue.length === 0) return undefined;
    return parseUnit(newValue);
}

function parseUnit(unitStr: string): Unit | undefined {
    return Object.values(Unit).includes(unitStr as Unit) ? unitStr as Unit : undefined;
}