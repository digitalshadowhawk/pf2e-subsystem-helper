import { PATTERNS } from "./utils.mjs";
import { parseLocationMeta, withLocationKeys } from "./location-meta.mjs";


/* ==========================================================================
   Page parsers used by the Subsystems window
   (Chases and Infiltration have their own parsers in utils.mjs / infiltration.mjs)
   ========================================================================== */

async function enrichPage(page) {
    const TextEditor = foundry.applications.ux.TextEditor.implementation;
    const html = await TextEditor.enrichHTML(page.text.content ?? "", { relativeTo: page });
    const template = document.createElement("template");
    template.innerHTML = html;
    return template;
}

/**
 * @param {JournalEntryPage} page
 * @returns {Promise<{key: string, html: string}[]>}
 */
export async function parseReputationLocations(page) {
    const template = await enrichPage(page);
    const locations = [];
    let inLocations = false;
    const firstHeading = template.content.querySelector("h1, h2, h3, h4, h5, h6");

    for (const el of template.content.querySelectorAll("h1, h2, h3, h4, h5, h6, p")) {
        const text = el.textContent.trim();
        if (el.tagName !== "P") {
            if (el !== firstHeading) inLocations = /location/i.test(text);
            continue;
        }
        const boldText = el.querySelector("strong, b")?.textContent.trim() ?? "";
        if (boldText && text.startsWith(boldText) && PATTERNS.reputation.test(boldText)) {
            inLocations = false;
            continue;
        }
        if (boldText && boldText === text) {
            inLocations = /location/i.test(text);
            continue;
        }
        if (inLocations && text) locations.push({
            key: `location-${locations.length}`,
            source: el.innerHTML,
            ...parseLocationMeta(el.innerHTML)
        });
    }
    return withLocationKeys(locations);
}
