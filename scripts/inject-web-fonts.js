const fs = require("fs");
const path = require("path");

function injectWebFonts() {
  const distIndexPath = path.join(__dirname, "..", "dist", "index.html");
  const templatePath = path.join(__dirname, "web-index-template.html");

  if (!fs.existsSync(distIndexPath)) {
    console.log("dist/index.html not found, skipping font injection");
    return;
  }

  const originalHtml = fs.readFileSync(distIndexPath, "utf-8");
  const template = fs.readFileSync(templatePath, "utf-8");

  const scriptMatch = originalHtml.match(/<script[^>]*src="\/_expo\/[^"]+\.js"[^>]*><\/script>/);
  if (!scriptMatch) {
    console.error("Could not find Expo bundle script tag in dist/index.html");
    return;
  }

  const scriptTag = scriptMatch[0];
  const newHtml = template.replace("<!-- SCRIPT_PLACEHOLDER -->", scriptTag);

  fs.writeFileSync(distIndexPath, newHtml);
  console.log("Successfully injected web fonts into dist/index.html");
}

injectWebFonts();
