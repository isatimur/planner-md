#!/usr/bin/env node
// Entry point for `npx planner-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/planner-md/scripts/planner-md.mjs';

main();
