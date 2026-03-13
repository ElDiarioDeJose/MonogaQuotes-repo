require('dotenv').config();
const { EmbedBuilder, AttachmentBuilder, Client, GatewayIntentBits, Emoji } = require('discord.js');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const hepburn = require('hepburn');
GlobalFonts.registerFromPath('./fonts/Felipa/Felipa-Regular.ttf', 'Felipa');
GlobalFonts.registerFromPath('./fonts/Zen_Old_Mincho/ZenOldMincho-Regular.ttf', 'Zen Old Mincho');
GlobalFonts.registerFromPath('./fonts/times.ttf', 'Times New Roman');
GlobalFonts.registerFromPath('./fonts/timesi.ttf', 'Times New Roman');
GlobalFonts.registerFromPath('./fonts/timesbd.ttf', 'Times New Roman');
GlobalFonts.registerFromPath('./fonts/timesbi.ttf', 'Times New Roman');

const ownerId = "1076517073963991140";

const colors = new Map([
    ["red", "#dc1111"], 
    ["black", "#453526"], 
    ["white", "#faf4f8"], 
    ["yellow", "#f39019"], 
    ["lilac", "#646492"], 
    ["blue", "#2573df"], 
    ["peach", "#fa776d"], 
    ["green", "#9ec140"],
    ["purple", "#801376"]
]);

const canvasX = 1280;
const canvasY = 720;

let animationNumber = 0;


const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

client.once('ready', () => {
    let canales = [/*'1226609846523138190', */'1477727031222603910', '1364686636868178021']
    for (let i = 0; i < canales.length; i++) {
        const canal = client.channels.cache.get(canales[i]);
        canal.send({
            content: '[ON]'
        });
    }
    console.log(`Conectado como ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    try {
        if (message.author.bot) return;
        let content = message.content;
        let channel = message.channel;
        let brackets = [content.indexOf("["), content.indexOf("]")]
        if (brackets[0] !== -1 && brackets[1] !== -1) {
            let contentSubstring = content.substring(brackets[0] + 1, brackets[1]);
            let contentEdited = contentSubstring.charAt(0).toUpperCase() + contentSubstring.substring(1);
            let contentLength = contentEdited.length;
            let command = content.substring(0, brackets[0]).toLowerCase();
            let alterSymbolPosition = command.indexOf("!");
            let commandColor = command.substring(alterSymbolPosition + 1, command.length);
            let isAlter = alterSymbolPosition !== -1;
            let textColor = "white";
            if (commandColor === "" || colors.has(commandColor)) {
                if (commandColor === "") {
                    let colorKeys = Array.from(colors.keys());
                    let color = "white";
                    while (color === "white" || color === "black" || color === "red") {
                        console.log(color);
                        color = colorKeys[Math.floor(Math.random() * colorKeys.length)];
                    }
                    commandColor = color;

                }
                if (commandColor === "white" || commandColor === "green") {
                    textColor = "black";
                }
                else if (isAlter) {
                    textColor = commandColor;
                    commandColor = "white";
                }
                let aux = "";
                console.log(contentEdited.length);
                if (contentLength == 0) {
                    contentEdited = commandColor;
                }
                else {
                    animationNumber++;
                }
                //if () {
                    let sections = separateContent(contentEdited);
                    if (sections.length > 2) {
                        aux = message.author.toString() + ": " + contentEdited;  
                        sections = ["Mucho texto"];
                    }
                //}
                let messagePieces = await generateImage(message, commandColor, sections, textColor);
                channel.send({
                    content: aux,
                    embeds: [messagePieces[1]],
                    files: [messagePieces[0]]
                });
                if (message.channel.permissionsFor(client.user).has('ManageMessages')) {
                    message.delete();
                }
                else {
                    console.log("Sin permisos");
                    channel.send({
                        content: "No tengo permisos para eliminar mensajes"
                    })
                }
            }
            else if (commandColor === "help") {
                generateHelpMessage(message);
            }
            else if (commandColor === "setanimationnumber") {
                setAnimationNumber(contentEdited, message);
            }
        }
    } catch(error) {
        console.log(error);
    }
});

function getSplitterSpaces(content) {
    let spacePositions = [0];
    for (let i = 0, j = 0; i < content.length; i++) {
        if (content.charAt(i) === ' ') {
            if (j === 5) {
                spacePositions.push(i);
                j = 0;
            }
            else {
                j++;
            }
        }
    }
    spacePositions.push(content.length);
    console.log(spacePositions);
    return spacePositions;
}

function separateContent(content) {
    let splitterSpaces = getSplitterSpaces(content);
    let sections = [];
    for (let i = 0, j = 1; j < splitterSpaces.length; i++, j++) {
        let section = content.substring(splitterSpaces[i], splitterSpaces[j]);
        sections.push(section);
    }
    return sections;
}

async function translateSections(sections) {
    let jpSections = [];
    for (let i = 0; i < sections.length; i++) {
        let translation = await translateContent(sections[i]);
        jpSections.push(translation);
    }
    return jpSections;
}

async function generateImage(message, commandColor, sections, textColor) {
    const canvas = createCanvas(canvasX, canvasY);
    const ctx = canvas.getContext('2d');
    let fontSizeOrg = 45;
    let fontSizeJp = 70;
    
    console.log(sections);
    let jpSections = await translateSections(sections);

    // Fondo
    ctx.fillStyle = colors.get(commandColor);
    ctx.fillRect(0, 0, canvasX, canvasY);

    // Barras superior / inferior
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvasX, canvasY / 7);
    ctx.fillRect(0, canvasY - canvasY / 7, canvasX, canvasY / 7);

    // Config base de texto
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;

    // Parámetros de layout
    const centerY = canvasY / 2;
    const sectionSpacing = 150;   // distancia vertical entre bloques ES+JP
    const pairGap = 60;           // separación entre ES y JP dentro del bloque

    // Longitud de referencia (puedes refinar esto más tarde usando measureText)
    const baseOrgLength = sections[sections.length - 1].length;
    const baseJpLength = jpSections[jpSections.length - 1].length;
    console.log("[" + baseOrgLength + ", " + baseJpLength + "]");

    for (let i = 0; i < sections.length; i++) {
        ctx.strokeStyle = colors.get(textColor);
        ctx.fillStyle = colors.get(textColor);

        let section = sections[i];
        console.log("ORG 0: " + baseOrgLength + " | ORG " + i + ": " + section.length);

        // Tamaño ES
        let sizeOrg = fontSizeOrg;
        if (baseOrgLength > 30) {
            sizeOrg = fontSizeOrg - (baseOrgLength - 30);
            console.log(fontSizeOrg + " - " + (baseOrgLength - 30) + " = " + sizeOrg);
        }
        ctx.font = 'italic ' + sizeOrg + 'px Times New Roman';

        // Centro del bloque i (ES+JP) para N secciones
        const blockCenterY = centerY + (i - (sections.length - 1) / 2) * sectionSpacing;

        // ES: por encima del centro del bloque
        const esY = blockCenterY - pairGap / 2;
        ctx.fillText(section, canvasX / 2, esY);

        // JP
        let jpSection = jpSections[i];
        console.log("JP 0: " + baseJpLength + " | JP " + i + ": " + jpSection.length);

        let sizeJp = fontSizeJp;
        if (baseJpLength > 1) {
            sizeJp = fontSizeJp - baseJpLength;
            console.log(fontSizeJp + " - " + baseJpLength + " = " + sizeJp);
        }
        ctx.font = sizeJp + 'px Zen Old Mincho';

        // JP: por debajo del centro del bloque
        const jpY = blockCenterY + pairGap / 2;
        ctx.fillText(jpSection, canvasX / 2, jpY);
    }

    // Texto inferior (no secciones)
    ctx.strokeStyle = colors.get(textColor);
    ctx.fillStyle = colors.get(textColor);
    ctx.font = '30px Times New Roman';
    ctx.fillText(
        "Animation Number " + animationNumber,
        canvasX / 2,
        canvasY / 2 + canvasY / 3 - 10
    );

    const buffer = canvas.toBuffer('image/png');
    let attachment = new AttachmentBuilder(buffer, { name: 'color.png' });
    let embed = new EmbedBuilder()
        .setColor(colors.get(commandColor))
        .setImage("attachment://color.png")
        .setFooter({
            text: message.author.username + "  •  Color: " + commandColor,
            iconURL: message.author.displayAvatarURL()
        })
        .setTimestamp();

    let result = [attachment, embed];
    return result;
}


function generateHelpMessage(message) {
    let explication = `
*Este bot está pensado para generar imágenes parecidas a las escenas de animación de Monogatari Series.*
Su uso es más sencillo de lo que parece a simple vista, quizás porque, como tal, los comandos son eliminados nada más **MonogaQuotes** los reconoce.
Hay tres formas de crear una escena de animación:
- \`color\`**[]**
- **[**\`texto\`**]**
- \`color\`**[**\`texto\`**]**
Es importante respetar la sintaxis del comando, es decir. El color debe ser entendible, 
sin erratas y no puede tener nada delante. Detrás del comando solo pueden ir el corchete de apertura, 
sin ningún espacio, porque, si no, el comando no funcionará.
Ejemplos:
- :x:\`Hola[]\`
- :x:\` [Hola]\`
- :white_check_mark:\`[Hola]\`
- :white_check_mark:\`red[]\`
- :white_check_mark:\`red[Hola]\`
En caso de que se escriba algo detrás del corchete de cierre, **MonogaQuotes** lo ignorará, 
insertando en la escena de animación el texto que esté dentro de los corchetes.

Puedes usar **!** al principio del comando para que invierta los colores, haciendo que el fondo sea de 
color blanco y el color de la fuente del color indicado en el comando.

Por último, aquí está la lista de los colores disponibles:
    `;
    let colorKeys = Array.from(colors.keys());
    for (let colorKey of colorKeys) {
        explication += "- " + colorKey.charAt(0).toUpperCase() + colorKey.substring(1) + " (" + colors.get(colorKey) + ")\n";
    }
    let embed = new EmbedBuilder()
        .setTitle("INSTRUCCIONES")
        .setDescription(explication)
        .setColor("#ffff00");
    message.reply({
        embeds: [embed]
    });
}

function setAnimationNumber(contentEdited, message) {
    let authorId = message.author.id;
    if (authorId === ownerId) {
        if (contentEdited.length > 0) {
            if (isInteger(contentEdited)) {
                animationNumber = parseInt(contentEdited);
                message.reply({
                    content: "Se ha establecido como número inicial de animación el número: " + animationNumber
                });
            }
            else {
                message.reply({
                    content: "El contenido debe ser un número"
                });
            }
        }
        else {
            message.reply({
                content: "El contenido no puede estar vacío"
            });
        }
    }
    else {
        message.reply({
            content: "No tienes permisos para usar este comando"
        });
    }
}

function isInteger(content) {
    return parseInt(content) == content;
}

async function translateContent(contentEdited) {
    let url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=ja&dt=t&q=" + contentEdited;
    try {
        const response = await fetch(url);
        const json = await response.json();
        const translated = json[0].map(section => section[0]).join('');
        return translated;
    } catch (error) {
        console.error('Error en traducción:', error);
        return 'Error al traducir';
    }
}

const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Bot OK'));
app.listen(3000, () => console.log('🌐 Web activa en puerto 3000'));

client.login(process.env.TOKEN);