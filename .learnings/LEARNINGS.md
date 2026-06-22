# Learnings

Corrections, insights, and knowledge gaps captured during development.

**Categories**: correction | insight | knowledge_gap | best_practice

---

## [LRN-20260622-001] correction

**Logged**: 2026-06-22
**Priority**: high
**Status**: resolved
**Area**: frontend

### Summary
CSS append workflow with heredoc fails when content contains single quotes — Bash heredoc delimiter cannot be inside quoted heredoc content.

### Details
When appending CSS to a minified single-line style.css, tried Bash heredoc (`cat >> file << 'CSSEOF'`). Failed with "unexpected EOF while looking for matching `''`" because the CSS content contained single-quoted strings (e.g., `font-family:'Oswald',...`). The heredoc delimiter `CSSEOF` appeared inside the CSS content as part of a quoted string, causing premature termination.

### Suggested Action
Use Python script to append CSS instead of Bash heredoc when content contains quotes. Write a temp `.py` file, execute it, then delete it.

### Metadata
- Source: error
- Related Files: D:\backups\projects\personal-site\style.css
- Tags: css, bash, heredoc, quoting
- Pattern-Key: shell.heredoc_quote_conflict
- Recurrence-Count: 1
- First-Seen: 2026-06-22
- Last-Seen: 2026-06-22

---

## [LRN-20260622-002] best_practice

**Logged**: 2026-06-22
**Priority**: medium
**Status**: pending
**Area**: frontend

### Summary
CSS variable migration: use variable aliases as a bridge, then migrate all references — don't leave dead variable names accumulating.

### Details
When redesigning from multi-color system (`--accent`, `--accent-warm`, `--accent-cyan`, etc.) to single-color (`--amber`), used variable aliases (`--accent:var(--amber)`) as a quick bridge. This works pragmatically but accumulates dead variable names. Better approach: do a full find-and-replace migration of all references, then delete old variable definitions. The alias approach is acceptable for quick iterations but should be cleaned up before production.

### Suggested Action
After redesign stabilizes, grep for all `var(--old-name)` and replace with `var(--amber)`, then remove alias block.

### Metadata
- Source: insight
- Related Files: D:\backups\projects\personal-site\style.css
- Tags: css, variables, migration, cleanup
- See Also: LRN-20260622-001
- Pattern-Key: css.variable_migration
- Recurrence-Count: 1
- First-Seen: 2026-06-22
- Last-Seen: 2026-06-22

---

## [LRN-20260622-003] best_practice

**Logged**: 2026-06-22
**Priority**: medium
**Status**: pending
**Area**: frontend

### Summary
Avoid `*{border-radius:0!important}` global sledgehammer — use targeted selectors instead.

### Details
Used `*{border-radius:0!important}` to remove all border-radius from a redesign. This forces every component to re-declare its intended radius with `!important`, creating a specificity war. Better approach: list the specific card-level selectors that should have `border-radius:0`, and let buttons/inputs keep their intentional radii.

### Suggested Action
Replace global `*{border-radius:0!important}` with targeted card selectors only.

### Metadata
- Source: insight (from simplify review)
- Related Files: D:\backups\projects\personal-site\style.css
- Tags: css, specificity, best-practice
- Pattern-Key: css.specificity_war
- Recurrence-Count: 1
- First-Seen: 2026-06-22
- Last-Seen: 2026-06-22

---

## [LRN-20260622-004] best_practice

**Logged**: 2026-06-22
**Priority**: low
**Status**: resolved
**Area**: frontend

### Summary
Inline `onmouseover`/`onmouseout` JavaScript for hover states is an anti-pattern — use pure CSS `:hover` instead.

### Details
Contact section had `<a onmouseover="this.style.color='var(--amber)'" onmouseout="this.style.color='var(--text-dim)'">`. This bypasses CSS, fails on touch devices, is inaccessible to keyboard users. Replaced with `.contact-link` class + CSS `:hover` rule.

### Suggested Action
Always use CSS `:hover` for hover state changes.

### Metadata
- Source: correction (from simplify review)
- Related Files: D:\backups\projects\personal-site\index.html, style.css
- Tags: css, accessibility, best-practice
- Pattern-Key: frontend.inline_js_hover
- Recurrence-Count: 1
- First-Seen: 2026-06-22
- Last-Seen: 2026-06-22

---

## [LRN-20260622-005] insight

**Logged**: 2026-06-22
**Priority**: medium
**Status**: pending
**Area**: frontend

### Summary
Append-only CSS workflow accumulates dead selectors — remove them when corresponding HTML elements are deleted.

### Details
When redesigning, removed `.hero-glow`, `.hero-grid`, `.hero-emoji` from HTML but their CSS rules remained in style.css. Added `display:none!important` as a bandaid instead of deleting. Dead-code sweep after structural HTML changes should be part of cleanup workflow.

### Suggested Action
After any HTML structure change, grep CSS for selectors that no longer match any element in HTML. Remove them.

### Metadata
- Source: insight (from simplify review)
- Related Files: D:\backups\projects\personal-site\style.css
- Tags: css, cleanup, dead-code
- Pattern-Key: css.dead_selectors
- Recurrence-Count: 1
- First-Seen: 2026-06-22
- Last-Seen: 2026-06-22

---
