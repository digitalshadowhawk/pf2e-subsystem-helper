export const isTagsPage = (page) => page?.type === "text" && /^\s*tags\s*$/i.test(page.name ?? "");

export const findTagsPage = (journal) => journal?.pages.find(isTagsPage) ?? null;

const clean = (text) => text.replace(/\s+/g, " ").trim();

/**
 * @param {object} [options]
 * @param {boolean} [options.secrets]
 * @returns {Map<string, string>}
 */
export function parseTagDefinitions(html, { secrets = false } = {}) {
    const template = document.createElement("template");
    template.innerHTML = html ?? "";
    const root = template.content;
    if (!secrets) for (const secret of root.querySelectorAll("section.secret:not(.revealed)")) secret.remove();

    const definitions = new Map();
    for (const line of root.querySelectorAll("p, li")) {
        if (line.querySelector("p, li")) continue;
        const text = clean(line.textContent);
        if (!text) continue;

        let name = "";
        let definition = "";
        const bold = line.querySelector("strong, b");
        const lead = bold ? clean(bold.textContent) : "";
        if (lead && text.startsWith(lead)) {
            name = lead.replace(/[:.–—-]+$/, "").trim();
            definition = text.slice(lead.length).replace(/^\s*[:.–—-]\s*/, "");
        } else {
            const match = text.match(/^([^:]{1,40}):\s*(.+)$/);
            if (match) [, name, definition] = match;
        }
        name = name.trim().toLowerCase();
        if (name && definition.trim()) definitions.set(name, definition.trim());
    }
    return definitions;
}

export const tagInfo = (tags = [], definitions = new Map()) =>
    tags.map((name) => ({ name, hint: definitions.get(name.toLowerCase()) ?? "" }));