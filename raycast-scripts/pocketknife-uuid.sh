#!/bin/bash

# Required parameters:
# @raycast.schemaVersion 1
# @raycast.title Generate UUIDs
# @raycast.mode silent

# Optional parameters:
# @raycast.icon 🔑
# @raycast.packageName Pocketknife
# @raycast.argument1 { "type": "text", "placeholder": "Count (default 5)", "optional": true }

COUNT="${1:-5}"
open "pocketknife://tool/uuid?count=${COUNT}"
