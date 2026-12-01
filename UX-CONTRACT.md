# UX contract

Source: user's full specification and explicit follow-up to remove excluded IDs. Final approved count: 106, not 115. No other repository or sibling app exists in this workspace.

| Capability | Canonical owner                  | Source of truth    | Allowed variants           | Verification           |
| ---------- | -------------------------------- | ------------------ | -------------------------- | ---------------------- |
| Form       | App.tsx native labelled fields   | User specification | initial, edit name         | Browser flow           |
| Scrollbar  | style.module.css global baseline | DESIGN.md          | forced colors              | Browser computed style |
| Toast      | inline role=status               | User specification | validation, export failure | Browser failure paths  |

States: form → reviewing → result. Editing name preserves award and design; replacing award preserves name and design; changing design preserves name and award. Changing answers returns to the form with current values. New recipient clears name and selections and retains history to avoid repeats. Reload restores preferences and history, not current certificate. LocalStorage access failures must not prevent generation.

No personal values enter URLs or network requests. Persistent names and history stay in browser storage under molodets:v1, per the latest user specification. No analytics or accounts.

The certificate canvas is the canonical artifact. Export is disabled until background and fonts finish loading. PNG/JPEG use the same pixels as the preview. File sharing uses navigator.canShare and handles cancellation without a false error. Saving always offers a manual image fallback. Native dialog provides focus trap, Escape, inert background and focus restoration.

Exhaustion never silently repeats. Offer general pool, edited categories, or explicit new cycle. New cycle excludes the current award so it cannot repeat immediately.
