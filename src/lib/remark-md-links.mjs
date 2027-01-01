// Lets posts link to each other by file, the way editors resolve links:
// [worlds in collision](../puzzles/20270101-worlds_in_collision.md) becomes
// /puzzles/20270101-worlds_in_collision/. A link to a .md file that doesn't exist fails the build.
import { existsSync } from "node:fs";
import path from "node:path";

const PAGES = path.join(process.cwd(), "src/pages");

export default function remarkMdLinks() {
    return (tree, file) => {
        const walk = (node) => {
            if (node.type === "link" && !/^[a-z]+:/i.test(node.url)) {
                const [target, hash] = node.url.split("#");
                if (target.endsWith(".md")) {
                    const abs = path.resolve(path.dirname(file.path), target);
                    if (!existsSync(abs)) throw new Error(`${file.path}: link to missing file ${node.url}`);
                    const rel = path.relative(PAGES, abs).replace(/\.md$/, "").split(path.sep).join("/");
                    node.url = `/${rel}/` + (hash ? `#${hash}` : "");
                }
            }
            node.children?.forEach(walk);
        };
        walk(tree);
    };
}
