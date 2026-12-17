"use strict";
const { randomBytes, createHmac, createHash, timingSafeEqual, scrypt } = require("node:crypto");
const { promisify } = require("node:util");
const derive = promisify(scrypt);
const E = require("./engine");
const sha = value => createHash("sha256").update(String(value)).digest("hex");
const token = () => randomBytes(32).toString("base64url");
function equal(a, b) {
  const x = Buffer.from(sha(a), "hex"), y = Buffer.from(sha(b), "hex");
  return timingSafeEqual(x, y);
}
function passwordInput(value) {
  if (typeof value !== "string" || value.length < 8 || value.length > 128) {
    E.fail("invalid-argument", "Use uma senha de 8 a 128 caracteres.");
  }
  return value;
}
function prehash(password, pepper) {
  if (!pepper || pepper.length < 24) throw Error("TOURNAMENT_PASSWORD_PEPPER inválido.");
  return createHmac("sha256", pepper).update(password).digest();
}
async function hashPassword(password, pepper) {
  passwordInput(password);
  const salt = randomBytes(16).toString("hex");
  const key = await derive(prehash(password, pepper), salt, 64);
  return { salt, hash: key.toString("hex") };
}
async function verifyPassword(password, credential, pepper) {
  if (typeof password !== "string" || password.length > 128 || !credential) return false;
  const key = await derive(prehash(password, pepper), credential.salt, 64);
  const expected = Buffer.from(credential.hash, "hex");
  return key.length === expected.length && timingSafeEqual(key, expected);
}
function code() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const { randomInt } = require("node:crypto");
  return Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join("");
}
module.exports = { sha, token, equal, hashPassword, verifyPassword, code };
