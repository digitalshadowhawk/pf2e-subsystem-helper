# Changelog

## 1.7.2
Fixes
- threshold values written with a minus sign are now read the same way in journal sheets as in the Subsystems window

Improvements
- internal cleanup with no intended change in behaviour: removed unused code and duplicate CSS, and combined repeated logic across the Subsystems window, journal sheets, and page builder
- GM-only actions in the Subsystems window are now checked in one place
- journal sheets for Infiltration pages now use the same DC adjustment logic as the Subsystems window
- simplified the saved data schema; existing tracker data is unaffected
- updated development dependencies

## 1.7.1
Fixes
- hide Influence Thresholds from Journals when players have observer permissions

## 1.7.0
New Features
- added the ability to import data from Bastion of Blasphemies to format the data into an editable journal in this module's format.

## 1.6.2
Improvements
- added influence thresholds data under influence entries

## 1.6.1
Improvements
- added victory point threshold data under victory point tracks

## 1.6.0
New Features
- added tooltips to tags for reputation locations
- added descriptions to research check groups

Improvements
- Standardized repo layout and release workflow

## 1.5.0
New Features
- added discovery options, location numbers, location levels, and tags to each location in the Reputation subsystem
- added "all locations"/"by faction" views for those locations
- added search and sort functionality to those locations, regardless of view

## 1.4.1
Improvements
- removed clickable journal links from player view
- added research threshold data under research topics
- unreached thresholds show grayed out to GMs, and don't show to players

## 1.4.0
New Features
- added the ability to toggle unused subsystems off

## 1.3.1
Fixes
- cleaned up some css to make the bastions integration discovered indicators match base research
- changed base research to only show carets under the research track to players when they're discovered, to avoid spoiling the thresholds

## 1.3.0
New Features
- added read-only adapter for Bastion of Blasphemies research data, including player-facing view of that data

## 1.2.1
Fixes
- actually put localization for journal sheet type names in the right spot
- removed logic gating hacking journal sheet registration to prevent erorrs when loading before anachronism

## 1.2.0
Improvements
- added increase/decrease buttons to reputation entries

## 1.1.2
Fixes
- added missing localization for journal sheet type names
- changed Infiltration player character buttons to match styling elsewhere

## 1.1.1
Fixes
- Research - removed duplicated code in the research page of the subsystem window causing duplicated entries when reading from the journal. Existing journal entries don't need any editing to take advantage of this fix.

## 1.1.0
New Features
- added subsystem builder application as an alternative to manually editing journal pages
- added "New Page" button in subsystems window
- added edit button directly to subsystem window and to journal pages
- added setting to allow GMs to decide whether to open the builder or default journal editor when clicking the edit button
- added the ability to set influence checks, weaknesses, and resistances as "undiscovered|discovered|always known" with secret block formatting and a toggle button

Improvements
- Influence weaknesses and resistances can now apply to specific checks and lores
- Victory Point sliders can now be adjusted while hidden from players
- Notes sections (ie. any unformatted or grouped text) now display for all subsystems

Fixes
- Hacking - regex pattern further safeguarded from text editor corruption
- Hacking - unnamed countermeasures and vulnerabilities stay unnamed when edited
- Influence Points now correctly referred to as (IP) instead of (RP)
- Reputation - removed check groups from this subsystem as there's no RAW reason to have them there.
- general code cleanup

## 1.0.0
complete rewrite:
- reimplemented all previously implemented subsystems and added Hacking from SF2e (requires either the SF2e system or SF2e Anachronism)
- removed svelte and libwrapper dependencies, everything is now written in pure javascript, handlebars, and css

## 0.0.9
- removed hard dependency on libWrapper (implemented shim fallback)
- added missing influence field for NPCs in the influence subsystem
- added reputation level and points to the reputation group headers

## 0.0.8
- accidentally added an extra bracket in module.json, removed that

## 0.0.7
- added libwrapper dependency, as the non-libwrapper fallback wasn't working properly

## 0.0.6
- made submenus like check or source groups collapsable
- added Reputation and Infiltration subsystems
- added inline effect links to reputation level effects
- added field to edit NPC name that I missed on inital implementation
- added penalties to NPCs in the influence subsystem
- removed extraneous commented out code
- reworked delete code to delete entries recursively
- fixed remove library and remove chase 
- removed unused reloadData functions

## 0.0.5
- "fixed" inline checks on party sheet by replacing them with a button that posts an inline check to chat

## 0.0.4
- hooked the subsytem tab into the party sheet on init, fixing the tab switching issue (hopefully for good this time)

## 0.0.3
- added Chases subsystem
- hopefully fixed party sheet tab switching on refresh issue

## 0.0.2
- fixed issue with build script resulting in broken module, no code changes in this version

## 0.0.1
initial module setup
new subsystems included are:
- Influence
- Research
- Victory Points
