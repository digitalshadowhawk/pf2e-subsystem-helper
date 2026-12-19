import { LANG, MODULE_ID } from "./constants.mjs";
import { BASTION_ID, bastionResearchTopics } from "./bastion.mjs";
import { BUILDERS, escapeHtml } from "./builders.mjs";
import { SHEET_CLASSES } from "./subsystem-sheets.mjs";

/**
 * Convert Bastion of Blasphemies research (its Campaign Manager data and Adventure Toolbox pages)
 * into ordinary Research pages in this module's journal format.
 *
 * Nothing from the adventure ships with this module: this copies text from the GM's own installed
 * adventure into their own world, when they ask for it.
 */

/* -------------------------------------------- */
/*  Ordering and page content                   */
/* -------------------------------------------- */

const sortName = (name) => String(name ?? "").replace(/^\s*the\s+/i, "").trim().toLowerCase();

export function bookOrder(topics) {
    return [...topics].sort((a, b) =>
        (a.level ?? Infinity) - (b.level ?? Infinity)
        || sortName(a.name).localeCompare(sortName(b.name), undefined, { sensitivity: "base" }));
}

function absoluteLinks(html, sourceJournal) {
    if (!sourceJournal) return html;
    return html.replace(/@UUID\[\.([^\]]+)\]/g, (_match, rest) => `@UUID[${sourceJournal.uuid}.JournalEntryPage.${rest}]`);
}

export function bastionPageHtml(topic) {
    const template = document.createElement("template");
    template.innerHTML = topic.page?.text?.content ?? "";
    const root = template.content;

    const notes = [];
    if (topic.level) notes.push(`<p>${escapeHtml(game.i18n.format(`${LANG}.Bastion.Convert.LevelNote`, { level: topic.level }))}</p>`);
    const rules = root.querySelector(".rules");
    if (rules?.innerHTML.trim()) notes.push(rules.innerHTML.trim());

    const thresholds = [...root.querySelectorAll("[data-threshold]")].map((element) => {
        const body = element.cloneNode(true);
        body.querySelector("strong, b")?.remove();
        return { points: Number(element.dataset.threshold), html: body.innerHTML.trim() };
    }).filter((t) => Number.isFinite(t.points));

    const html = BUILDERS.research.toHtml({
        name: topic.name,
        headingLevel: 2,
        notes: notes.join("\n"),
        groups: [],
        thresholds
    });
    return absoluteLinks(html, topic.page?.parent);
}

/* -------------------------------------------- */
/*  Dialog                                      */
/* -------------------------------------------- */

/**
 * @param {object} options
 * @param {JournalEntry|null} options.currentJournal
 */
export async function promptBastionConversion({ currentJournal = null } = {}) {
    if (!game.user.isGM) return;
    const topics = bastionResearchTopics();
    if (!topics.length) {
        ui.notifications.warn(_loc(`${LANG}.Bastion.Convert.NoTopics`));
        return;
    }

    const t = (key) => _loc(`${LANG}.Bastion.Convert.${key}`);
    const content = `
        <p>${game.i18n.format(`${LANG}.Bastion.Convert.Intro`, { count: topics.length })}</p>
        <div class="form-group">
            <label>${t("Target")}</label>
            <div class="form-fields">
                <select name="target">
                    <option value="new" selected>${t("TargetNew")}</option>
                    ${currentJournal ? `<option value="current">${game.i18n.format(`${LANG}.Bastion.Convert.TargetCurrent`, { name: escapeHtml(currentJournal.name) })}</option>` : ""}
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>${t("JournalName")}</label>
            <div class="form-fields"><input type="text" name="journalName" value="${escapeHtml(t("DefaultName"))}"></div>
            <p class="hint">${t("JournalNameHint")}</p>
        </div>
        <div class="form-group">
            <label>${t("Existing")}</label>
            <div class="form-fields">
                <select name="existing">
                    <option value="skip" selected>${t("Skip")}</option>
                    <option value="replace">${t("Replace")}</option>
                </select>
            </div>
            <p class="hint">${t("ExistingHint")}</p>
        </div>
        <div class="form-group">
            <label>${t("ImportProgress")}</label>
            <div class="form-fields"><input type="checkbox" name="importProgress" checked></div>
            <p class="hint">${t("ImportProgressHint")}</p>
        </div>`;

    const choices = await foundry.applications.api.DialogV2.input({
        window: { title: t("Title"), icon: "fa-solid fa-file-import" },
        position: { width: 480 },
        content,
        ok: { label: t("Convert"), icon: "fa-solid fa-file-import" }
    });
    if (!choices) return;

    await convertBastionResearch({
        topics,
        journal: choices.target === "current" ? currentJournal : null,
        journalName: choices.journalName?.trim() || t("DefaultName"),
        replace: choices.existing === "replace",
        importProgress: !!choices.importProgress
    });
}

/* -------------------------------------------- */
/*  Conversion                                  */
/* -------------------------------------------- */

/**
 * @param {object} options
 * @param {object[]} options.topics
 * @param {JournalEntry|null} options.journal
 * @param {string} options.journalName
 * @param {boolean} options.replace
 * @param {boolean} options.importProgress
 */
export async function convertBastionResearch({ topics, journal, journalName, replace, importProgress }) {
    journal ??= await JournalEntry.implementation.create({ name: journalName });
    if (!journal) return;

    const existing = new Map(journal.pages
        .filter((p) => p.getFlag(MODULE_ID, "bastionKey"))
        .map((p) => [p.getFlag(MODULE_ID, "bastionKey"), p]));

    const ordered = bookOrder(topics);
    const sortStart = Math.max(0, ...journal.pages.map((p) => p.sort ?? 0));
    const toCreate = [];
    const toUpdate = [];
    const converted = [];
    let skipped = 0;

    ordered.forEach((topic, index) => {
        const content = bastionPageHtml(topic);
        const page = existing.get(topic.key);
        if (page && !replace) {
            skipped++;
            converted.push([topic, page.id]);
            return;
        }
        if (page) {
            toUpdate.push({ _id: page.id, name: topic.name, "text.content": content });
            converted.push([topic, page.id]);
            return;
        }
        toCreate.push({
            name: topic.name,
            type: "text",
            sort: sortStart + (index + 1) * 100000,
            text: { content, format: CONST.JOURNAL_ENTRY_PAGE_FORMATS.HTML },
            flags: {
                core: { sheetClass: SHEET_CLASSES.research },
                [MODULE_ID]: { bastionKey: topic.key }
            }
        });
    });

    if (toUpdate.length) await journal.updateEmbeddedDocuments("JournalEntryPage", toUpdate);
    const created = toCreate.length ? await journal.createEmbeddedDocuments("JournalEntryPage", toCreate) : [];
    for (const page of created) {
        const topic = ordered.find((t) => t.key === page.getFlag(MODULE_ID, "bastionKey"));
        if (topic) converted.push([topic, page.id]);
    }

    const data = game.settings.get(MODULE_ID, "subsystems").toObject();
    data.research.journal = journal.uuid;
    if (importProgress) {
        for (const [topic, pageId] of converted) {
            const max = topic.thresholds.at(-1) ?? 0;
            data.research.topics[pageId] = {
                ...(data.research.topics[pageId] ?? {}),
                discovered: topic.discovered,
                points: Math.clamp(topic.points, 0, max),
                categories: {}
            };
        }
    }
    await game.settings.set(MODULE_ID, "subsystems", data);

    await game.settings.set(MODULE_ID, "bastionResearch", false);

    ui.notifications.info(game.i18n.format(`${LANG}.Bastion.Convert.Done`, {
        created: created.length, replaced: toUpdate.length, skipped, journal: journal.name
    }));

    
}

/* -------------------------------------------- */
/*  Revert                                      */
/* -------------------------------------------- */

export async function promptBastionRevert() {
    if (!game.user.isGM) return;
    const t = (key) => _loc(`${LANG}.Bastion.Revert.${key}`);
    const content = `
        <p>${t("Intro")}</p>
        <div class="form-group">
            <label>${t("SyncProgress")}</label>
            <div class="form-fields"><input type="checkbox" name="syncProgress"></div>
            <p class="hint">${t("SyncProgressHint")}</p>
        </div>`;

    const choices = await foundry.applications.api.DialogV2.input({
        window: { title: t("Title"), icon: "fa-solid fa-rotate-left" },
        position: { width: 480 },
        content,
        ok: { label: t("Revert"), icon: "fa-solid fa-rotate-left" }
    });
    if (!choices) return;

    let synced = 0;
    if (choices.syncProgress) synced = await syncProgressToBastion();
    await game.settings.set(MODULE_ID, "bastionResearch", true);
    ui.notifications.info(synced ? game.i18n.format(`${LANG}.Bastion.Revert.DoneSynced`, { synced }) : _loc(`${LANG}.Bastion.Revert.Done`));
}

/**
 * @returns {Promise<number>}
 */
export async function syncProgressToBastion() {
    const data = game.settings.get(MODULE_ID, "subsystems");
    const journal = data.research.journal ? fromUuidSync(data.research.journal) : null;
    if (!journal) return 0;

    const campaign = game.settings.get(BASTION_ID, "campaign").toObject();
    if (!campaign.research) return 0;

    let synced = 0;
    for (const page of journal.pages) {
        const key = page.getFlag(MODULE_ID, "bastionKey");
        const state = key && data.research.topics[page.id];
        if (!state || !campaign.research[key]) continue;
        campaign.research[key].discovered = !!state.discovered;
        campaign.research[key].points = Number(state.points) || 0;
        synced++;
    }
    if (synced) await game.settings.set(BASTION_ID, "campaign", campaign);
    return synced;
}