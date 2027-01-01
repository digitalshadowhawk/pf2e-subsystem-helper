import { CHASE_TYPES, REPUTATION } from "./utils.mjs";

export class SubsystemData extends foundry.abstract.DataModel {
    static defineSchema() {
        const fields = foundry.data.fields;
        const count = (options = {}) => new fields.NumberField({
            required: true, nullable: false, integer: true, min: 0, initial: 0, ...options
        });
        const baseState = () => ({
            discovered: new fields.BooleanField({ initial: false }),
            points: count()
        });
        const subsystem = (state) => new fields.SchemaField({
            journal: new fields.DocumentUUIDField({ type: "JournalEntry", nullable: true, initial: null }),
            topics: new fields.TypedObjectField(new fields.SchemaField(state))
        });
        return {
            research: subsystem({
                ...baseState(),
                categories: new fields.TypedObjectField(
                    count()
                )
            }),
            influence: subsystem({
                ...baseState(),
                max: new fields.NumberField({ nullable: true, integer: true, min: 0, initial: null }),
                active: new fields.ArrayField(new fields.StringField({ blank: false }), { initial: [] }),
                revealed: new fields.ArrayField(new fields.NumberField({ required: true, nullable: false, integer: true }), { initial: [] })
            }),
            reputation: subsystem({
                discovered: new fields.BooleanField({ initial: false }),
                points: count({ min: REPUTATION.min, max: REPUTATION.max }),
                completed: new fields.ArrayField(new fields.StringField({ blank: false }), { initial: [] }),
                discoveredLocations: new fields.ArrayField(new fields.StringField({ required: true, blank: false })),
            }),
            chases: subsystem({
                discovered: new fields.BooleanField({ initial: false }),
                obstacle: count(),
                points: count(),
                opponent: count({ initial: 1 }),
                round: count({ min: 1, initial: 1 }),
                type: new fields.StringField({ required: true, choices: CHASE_TYPES, initial: "chaseDown" }),
                pace: count({ initial: 1 }),
                rounds: new fields.NumberField({ nullable: true, integer: true, min: 1, initial: null }),
                revealedThrough: count(),
                partySize: new fields.NumberField({ nullable: true, integer: true, min: 1, initial: null })
            }),
            infiltration: subsystem({
                discovered: new fields.BooleanField({ initial: false }),
                ap: count(),
                edge: count(),
                round: count({ min: 1, initial: 1 }),
                pcs: new fields.TypedObjectField(new fields.SchemaField({
                    objective: count(),
                    ip: new fields.TypedObjectField(count()),
                    cleared: new fields.ArrayField(new fields.StringField({ blank: false }))
                })),
                group: new fields.TypedObjectField(count()),
                groupCleared: new fields.ArrayField(new fields.StringField({ blank: false })),
                complications: new fields.TypedObjectField(new fields.SchemaField({
                    active: new fields.BooleanField({ initial: false }),
                    resolved: new fields.BooleanField({ initial: false }),
                    points: count()
                })),
                opportunities: new fields.ArrayField(new fields.StringField({ blank: false })),
                reached: new fields.ArrayField(new fields.NumberField({ integer: true })),
                alerts: new fields.ArrayField(new fields.NumberField({ integer: true }))
            }),
            victory: subsystem(baseState()),
            hacking: subsystem({
                discovered: new fields.BooleanField({ initial: false }),
                round: count({ min: 1, initial: 1 }),
                points: new fields.TypedObjectField(new fields.SchemaField({
                    successes: count(),
                    failures: count()
                })),
                exploited: new fields.ArrayField(new fields.StringField({ blank: false })),
                countermeasures: new fields.TypedObjectField(new fields.SchemaField({
                    noticed: new fields.BooleanField({ initial: false }),
                    disabled: new fields.BooleanField({ initial: false }),
                    triggered: new fields.BooleanField({ initial: false })
                })),
                alerts: new fields.ArrayField(new fields.StringField({ blank: false }))
            })
        };
    }
}