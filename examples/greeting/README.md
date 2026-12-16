# Greeting CLI

Run from this directory with Node.js 16.13 or later. To keep this exercise separate from other runs, set a temporary preferences directory in PowerShell.

```powershell
$env:HELLO_SETTINGS_DIR = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
node hello.cjs Rigo --language french
node hello.cjs Rigo --language italian
node hello.cjs Rigo
node hello.test.cjs
```

The first run saves French. The second reports an unsupported language on stderr, prints an English greeting on stdout and exits with status 1. The last greeting is French again. The tests use their own temporary settings.

English, Spanish and French are supported. Use `--uppercase` for capitals and `--json` for structured output. A missing language value or a repeated language option stops the command without a greeting.
