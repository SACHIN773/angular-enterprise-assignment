# AI Engineering Prompt Log

## 1. Authentication Layer Design
* **Prompt Given**: "Create an Angular 17+ standalone auth service using Signals and PLATFORM_ID to prevent SSR crashes."
* **Architectural Decision Note**: Explicitly chose `sessionStorage` instead of custom state properties to handle session persistence across page refreshes.

## 2. Admin Inventory CRUD Overlay
* **Prompt Given**: "Build a centered popup dialog form for creating and updating product listings using inline flex styles."
* **Architectural Decision Note**: Used standard inline style properties directly inside the component template instead of external SCSS definitions to avoid breaking layout changes.

## 3. Route Guard Security Implementation
* **Prompt Given**: "Generate functional router activate guards using lookups against shared context status signals."
* **Architectural Decision Note**: Mounted specific route trees linking target parameters to ensure standard customers cannot brute-force administrative endpoints.