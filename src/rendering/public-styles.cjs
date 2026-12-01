"use strict";

const shared = (name) => ({
    source: `_includes/fragments/css/${name}.css`,
    href: `/css/shared/${name}.css`
});

const local = (name) => ({
    source: `css/${name}.css`,
    href: `/css/${name}.css`
});

const foundation = [shared("fonts"), shared("public-theme")];

const chrome = [shared("public-header"), shared("public-footer")];

function catalogueStyles(page) {
    return [...foundation, local(page), ...chrome];
}

function informationStyles(page) {
    return [...foundation, shared("information-shell"), local(page), ...chrome];
}

function legalStyles() {
    return [...foundation, shared("legal"), ...chrome];
}

function renderStyles(files, marker = "") {
    const attribute = marker ? ` data-katcode-styles="${marker}"` : "";
    return files
        .map((file) => {
            const data = marker && file.source === `css/${marker}.css` ? attribute : "";
            return `<link rel="stylesheet" href="${file.href}"${data}>`;
        })
        .join("\n");
}

module.exports = {
    catalogueStyles,
    informationStyles,
    legalStyles,
    renderStyles
};
