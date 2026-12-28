
"use strict";
// Uso: node merge-tournament-rules.cjs regras-atuais.json regras-unificadas.json --legacy-open=rooms,posts,...
const fs = require("node:fs");
const build = require("./tournament-rules.cjs");
const { parse, merge } = require("./tournament-rules-merge.js");
if (require.main === module) {
    try {
        const [, , src, dst, flag] = process.argv;
        if (!src || !dst || (flag && !flag.startsWith("--legacy-open="))) throw Error("Consulte TORNEIOS-LEIA-ME.md.");
        const keys = flag ? flag.slice("--legacy-open=".length).split(",").filter(Boolean) : [];
        const result = merge(parse(fs.readFileSync(src, "utf8")), build(), keys);
        fs.writeFileSync(dst, JSON.stringify(result, null, 2) + "\n", { flag: "wx" });
        console.log("Arquivo criado. Revise e teste as regras antes de publicar.");
    } catch (e) { console.error(e.message); process.exitCode = 1; }
}
