// Copyright (C) 2026 Ricardo Rabassó Rodríguez, operating as Rabassoft
// SPDX-License-Identifier: MIT

// Keep the original workspace command as a shortcut to the packaged CLI.
process.argv.splice(2, 0, 'compile');
await import('../packages/core/bin/schema-engine.mjs');
