#!/bin/bash
# Start the heartbeat scheduler worker

cd "$(dirname "$0")/.."
node src/scheduler.worker.js