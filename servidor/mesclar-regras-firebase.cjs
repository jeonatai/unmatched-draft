// Uso: node mesclar-regras-firebase.cjs regras-atuais.json UID regras-mescladas.json
// O arquivo original permanece intacto.
const fs = require("node:fs");
const [input, uid, output] = process.argv.slice(2);
if (!input || !output || !/^[A-Za-z0-9_-]{1,128}$/.test(uid || "")) {
  console.error("Uso: node mesclar-regras-firebase.cjs regras-atuais.json UID regras-mescladas.json");
  process.exit(1);
}
function withoutComments(text) {
  let out = "", quoted = false, escaped = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (quoted) {
      out += c;
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') quoted = false;
    } else if (c === '"') { quoted = true; out += c; }
    else if (c === "/" && n === "/") { while (i < text.length && text[i] !== "\n") i++; out += "\n"; }
    else if (c === "/" && n === "*") {
      i += 2; while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++; out += " ";
    } else out += c;
  }
  return out;
}
const rules = JSON.parse(withoutComments(fs.readFileSync(input, "utf8").replace(/^\uFEFF/, "")));
if (!rules.rules || typeof rules.rules !== "object") throw Error("O JSON precisa conter o objeto rules.");
if (fs.existsSync(output)) throw Error("O arquivo de saída já existe. Escolha outro nome.");
const allow = "auth != null && auth.uid === '" + uid + "'";
function wildcard(parent, fallback) {
  const found = Object.keys(parent).filter(k => k.startsWith("$"));
  if (found.length > 1) throw Error("Há mais de uma regra curinga. Revise manualmente.");
  return found[0] || fallback;
}
function add(path, permission) {
  let node = rules.rules;
  for (const k of path) {
    if (!node[k]) node[k] = {};
    if (typeof node[k] !== "object" || Array.isArray(node[k])) throw Error("Estrutura de regras inesperada.");
    node = node[k];
  }
  for (const prop of [".read", ".write"]) {
    const old = node[prop];
    if (old === true || old === "true") continue;
    node[prop] = old == null || old === false || old === "false" ? "(" + permission + ")" : "(" + old + ") || (" + permission + ")";
  }
}
rules.rules.posts = rules.rules.posts || {};
rules.rules.heroStats = rules.rules.heroStats || {};
const postKey = wildcard(rules.rules.posts, "$postId"), heroKey = wildcard(rules.rules.heroStats, "$heroId");
add(["posts", postKey], allow + " && " + postKey + ".beginsWith('tournament_')");
add(["heroStats", heroKey], allow);
fs.writeFileSync(output, JSON.stringify(rules, null, 2) + "\n", { flag: "wx" });
console.log("Regras salvas em " + output + ". Revise as regras superiores e validações antes de publicar.");
if (rules.rules[".write"] === true || rules.rules[".write"] === "true") {
  console.warn("A escrita na raiz já está liberada. As regras filhas não conseguem restringi-la.");
}
