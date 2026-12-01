import { parse } from "parse5";

function documentSignature(html, scriptingEnabled) {
    return JSON.stringify(parse(html, { scriptingEnabled }), (key, value) => {
        if (key === "parentNode" || key === "sourceCodeLocation") {
            return undefined;
        }

        return value;
    });
}

export function optimiseHtml(html, file) {
    const document = parse(html, {
        sourceCodeLocationInfo: true
    });

    const edits = new Map();

    function visit(node) {
        const location = node.sourceCodeLocation;
        const tag = location?.startTag;

        if (tag) {
            const attributes = Object.values(tag.attrs ?? location.attrs ?? {});

            for (const attribute of attributes) {
                const end = attribute.startOffset;
                let start = end;

                while (start > tag.startOffset && /[\t\n\f\r ]/.test(html[start - 1])) {
                    start--;
                }

                if (end - start > 1) {
                    edits.set(start, {
                        start,
                        end,
                        value: " "
                    });
                }
            }
        }

        for (const child of node.childNodes ?? []) {
            visit(child);
        }

        if (node.content) {
            visit(node.content);
        }
    }

    visit(document);

    let optimised = html;

    const ordered = [...edits.values()].sort((a, b) => b.start - a.start);

    let boundary = html.length;

    for (const edit of ordered) {
        if (edit.end > boundary) {
            throw new Error(`Overlapping HTML edits: ${file}`);
        }

        optimised = optimised.slice(0, edit.start) + edit.value + optimised.slice(edit.end);

        boundary = edit.start;
    }

    for (const scriptingEnabled of [true, false]) {
        if (
            documentSignature(html, scriptingEnabled) !==
            documentSignature(optimised, scriptingEnabled)
        ) {
            throw new Error(`HTML document structure changed: ${file}`);
        }
    }

    return optimised;
}
