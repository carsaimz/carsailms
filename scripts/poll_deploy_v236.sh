#!/bin/bash
# v2.36 — poll production footer version until 2.36.0 appears (max ~9 min)
for i in $(seq 1 18); do
  v=$(curl -s --max-time 20 https://carsailms.vercel.app | grep -o 'v2\.[0-9]*\.[0-9]*' | head -1)
  echo "[$i] footer=$v"
  if [ "$v" = "v2.36.0" ]; then
    echo "DEPLOY_OK"
    curl -s --max-time 20 https://carsailms.vercel.app/api/health | head -c 220; echo
    exit 0
  fi
  sleep 30
done
echo "DEPLOY_TIMEOUT"
exit 1
