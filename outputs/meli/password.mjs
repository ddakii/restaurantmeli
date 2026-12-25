import { randomBytes, scryptSync } from "node:crypto";
const p = process.env.ADMIN_PASSWORD;
if (!p || p.length < 14) throw Error("Minimum 14 characters");
const salt = randomBytes(20).toString("hex");
console.log(
  "ADMIN_HASH=" +
    salt +
    "." +
    scryptSync(p, salt, 64).toString("hex") +
    "\nSESSION_SECRET=" +
    randomBytes(48).toString("hex"),
);
