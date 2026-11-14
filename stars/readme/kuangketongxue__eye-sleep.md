# Stretch Eye Reminder

A simple local Windows reminder that starts after sign-in and forces a full-screen break:

- Every 2 hours during the day for eye exercises and stretching
- Every night from `22:00` to `4:30` to push you to sleep
- Without stopping your existing apps, downloads, scripts, or background work

This repo is packaged as a Codex/Cursor-style skill and also works as a plain local installer for Windows.

## What it does

- Runs quietly in the background after you sign in
- Shows a black full-screen overlay when it is time to rest or sleep
- Uses this schedule:
  - `4:30` to `22:00`: every `2` hours, a `10` minute break for eye exercises and stretching
  - `22:00` to `4:30`: the screen stays black and reminds you to sleep

## Best for

- People who sit in front of a screen for long hours
- Users who want a hard reminder instead of a soft popup
- People who do not want the reminder to kill running programs

## One-click install

### Option 1: Double-click install

1. Download this repo as ZIP and unzip it.
2. Double-click [Install-StretchEyeReminder.bat](./Install-StretchEyeReminder.bat).
3. The app will install, add auto-start, and launch immediately.

### Option 2: PowerShell install

Run:

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\Install-StretchEyeReminder.ps1
```

## One-click uninstall

Double-click [Uninstall-StretchEyeReminder.bat](./Uninstall-StretchEyeReminder.bat)

or run:

```powershell
powershell.exe -ExecutionPolicy Bypass -File .\scripts\Uninstall-StretchEyeReminder.ps1
```

## What gets installed

- App files into `%LOCALAPPDATA%\StretchEyeReminderApp`
- Auto-start in your login startup list
- A background watcher that brings it back if it stops
- A background tray process

## How to verify it is running

After install, this log file should appear and keep updating:

```text
%LOCALAPPDATA%\StretchEyeReminder\app.log
```

Typical log lines look like:

```text
App started, next reminder: Eye Exercise and Stretch Time 18:30
Break started: wellness, duration 600 seconds
Break finished
```

## Skill contents

- `SKILL.md`: skill instructions
- `agents/openai.yaml`: UI metadata
- `assets/`: app files
- `scripts/`: install and uninstall scripts

## Notes

- This project is Windows-only.
- The black screen reminder does not close your running work.
- If auto-start ever fails, both startup entries should still point to `Launch-StretchEyeReminder.vbs`.
