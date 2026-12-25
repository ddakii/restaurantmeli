// Local preview only. Never forward cookies, API requests or staff pages.
import { createServer, get } from "node:http";
import { networkInterfaces } from "node:os";
const host = new URL(process.env.MENU_ORIGIN);
const subnet = Object.values(networkInterfaces())
  .flat()
  .find((i) => i.address === host.hostname && i.family === "IPv4");
if (
  !subnet ||
  !/^192\.168\.|^10\.|^172\.(1[6-9]|2[0-9]|3[01])\./.test(host.hostname)
)
  throw Error("Use a private LAN IP");
const local = (ip) =>
  ip
    .split(".")
    .every(
      (part, i) =>
        (Number(part) & Number(subnet.netmask.split(".")[i])) ===
        (Number(host.hostname.split(".")[i]) &
          Number(subnet.netmask.split(".")[i])),
    );
createServer((req, res) => {
  const path = req.url.split("?")[0];
  if (
    req.method !== "GET" ||
    !local(req.socket.remoteAddress) ||
    req.headers.host !== host.host ||
    path.includes("..") ||
    !/^\/(menyja|fotografite\.html|[0-8]\.webp|ushqime\/\d+\.jpg|_next\/static\/[\w./-]+)$/.test(
      path,
    )
  ) {
    res.writeHead(404, { "Content-Type": "text/html;charset=utf-8" });
    res.end('<a href="/menyja">Kthehu te menyja</a>');
    return;
  }
  get(
    {
      headers: { "x-meli-menu": "1" },
      hostname: "127.0.0.1",
      port: new URL(process.env.SITE_URL).port,
      path,
    },
    (up) => {
      res.writeHead(up.statusCode, {
        "Content-Type":
          up.headers["content-type"] || "application/octet-stream",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      up.pipe(res);
    },
  ).on("error", () => {
    res.writeHead(503);
    res.end();
  });
}).listen(Number(host.port), host.hostname, () =>
  console.log(host.origin + "/menyja"),
);
