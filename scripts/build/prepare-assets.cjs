const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../..");
const build = path.join(root, ".build");
const output = path.join(build, "public");

for (const directory of [build, output]) {
    if (fs.existsSync(directory) && fs.lstatSync(directory).isSymbolicLink()) {
        throw new Error(`Refusing to use symlink: ${directory}`);
    }
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(path.join(output, "css"), { recursive: true });
fs.mkdirSync(path.join(output, "js"), { recursive: true });
