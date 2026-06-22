# Errors

Command failures and integration errors.

---

## [ERR-20260622-001] bash_heredoc

**Logged**: 2026-06-22
**Priority**: medium
**Status**: resolved
**Area**: frontend

### Summary
Bash heredoc fails when CSS content contains single quotes — `unexpected EOF while looking for matching ''`

### Error
```
/usr/bin/bash: -c: line 1: unexpected EOF while looking for matching `''
```

### Context
- Attempted: `cat >> style.css << 'CSSEOF'` with CSS containing `font-family:'Oswald',...`
- The heredoc content had single-quoted strings that conflicted with the heredoc delimiter
- Workaround: Use Python script to write CSS instead

### Suggested Fix
Never use Bash heredoc for CSS/JS content containing quotes. Use Python file write instead.

### Metadata
- Reproducible: yes
- Related Files: D:\backups\projects\personal-site\style.css
- See Also: LRN-20260622-001

---
