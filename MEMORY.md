# MEMORY.md

## Project

Fiasco Companion Web App

Offline companion app for the TRPG Fiasco.

---

## Tech Stack

* HTML
* CSS
* Vanilla JavaScript (ES6)
* JSON
* localStorage

No frameworks.
No backend.
No database.
No authentication.
No external APIs.
No npm dependencies.

---

## Development Principles

1. Mobile-first UI
2. Responsive layout
3. All logic runs in the browser
4. Separate responsibilities by file
5. Keep functions small and reusable
6. Prefer readability over abstraction
7. Use semantic HTML
8. Avoid global variables when possible

---

## Folder Structure

/
├── index.html
├── css/
│ └── style.css
├── js/
│ ├── app.js
│ ├── dice.js
│ ├── setup.js
│ ├── board.js
│ └── dataLoader.js
├── data/
│ ├── playsets/
│ ├── tilt.json
│ └── aftermath.json
└── assets/

---

## Features

### 1. Playset Viewer

* Load playsets from JSON
* Display:

  * Relationships
  * Needs
  * Objects
  * Locations
* Accordion UI

### 2. Dice Manager

* Generate playerCount × 4 d6
* Display remaining dice
* Remove used dice
* Persist state in localStorage

### 3. Setup Wizard

Step 1:
Choose player count

Step 2:
Choose playset

Step 3:
Generate dice pool

Step 4:
Select relationships and elements

Step 5:
Show summary

### 4. Relationship Board

* SVG-based diagram
* Click connection lines
* Show:

  * Relationship
  * Need
  * Object
  * Location

### 5. Tilt

* Select two remaining dice
* Read result from tilt.json
* Display category and description

### 6. Aftermath

* Input white dice total
* Input black dice total
* Calculate difference
* Display ending text

---

## UI Rules

Use cards and large touch targets.

Preferred sections:

* Home
* Setup
* Board
* Tilt
* Aftermath

Dark theme preferred.

---

## State Management

Single application state object:

state = {
playerCount: 0,
selectedPlayset: null,
dicePool: [],
relationships: [],
tiltResult: null,
aftermathResult: null
};

Persist state to localStorage after every major action.

---

## Coding Rules

* Use const by default
* Use let only when mutation is required
* Prefer pure functions
* Avoid deeply nested conditionals
* Write comments for non-obvious logic
* Keep files under approximately 250 lines when possible
* Do not introduce frameworks
* Do not add build steps

---

## Goal

Produce a simple, maintainable, offline-first Fiasco companion application that can be opened directly in a browser and played around a physical table.
