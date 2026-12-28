import { build } from "vite";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const output = await build({
  base: "./",
  build: {
    write: false,
    assetsInlineLimit: 1000000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const files = [output].flat().flatMap((group) => group.output);
const script = files.find((f) => f.type === "chunk" && f.isEntry);
const css = files.find((f) => f.fileName.endsWith(".css"));
if (!script || !css || files.filter((f) => f.type === "chunk").length !== 1)
  throw Error("Unexpected output");
const logo =
  "data:image/svg+xml;base64," +
  readFileSync("public/mark.svg").toString("base64");
const html = readFileSync("index.html", "utf8")
  .replace("/mark.svg", logo)
  .replace(
    "</body>",
    () =>
      "<template>" +
      readFileSync("public/THIRD-PARTY.txt", "utf8")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;") +
      "</template></body>",
  )
  .replace("</head>", () => "<style>" + css.source + "</style></head>")
  .replace(
    /<script type="module".*?<\/script>/,
    () =>
      '<script type="module">' +
      script.code
        .replaceAll("./mark.svg", logo)
        .replaceAll("</script", "<\\/script") +
      "</script>",
  );
mkdirSync("portable", { recursive: true });
writeFileSync("portable/Warqa-Studio.html", html);
