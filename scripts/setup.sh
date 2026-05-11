#!/usr/bin/env bash
set -e

echo "Installing backend dependencies..."
(cd backend && npm install)

echo "Installing mobile dependencies..."
(cd mobile && npm install)

echo "Setup complete."

