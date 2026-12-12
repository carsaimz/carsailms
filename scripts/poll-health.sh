#!/bin/bash
# Poll Vercel deployment health until the expected version is live.
EXPECTED="${1:-2.187.0}"
MAX="${2:-40}"   # 40 x 15s = 10 min
for i in $(seq 1 "$MAX"); do
  R=$(curl -s --max-time 20 https://carsailms.vercel.app/api/health)
  if echo "$R" | grep -q "\"version\":\"$EXPECTED\"" && echo "$R" | grep -q '"ok":true'; then
    echo "[$i/$MAX] EXPECTED_VERSION_LIVE $EXPECTED"
    echo "$R"
    exit 0
  fi
  V=$(echo "$R" | grep -oE '"version":"[^"]+"' | cut -d'"' -f4)
  echo "[$i/$MAX] version=$V (waiting for $EXPECTED)"
  sleep 15
done
echo "TIMEOUT_EXPECTED=$EXPECTED"
exit 1
