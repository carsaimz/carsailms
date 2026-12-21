#!/bin/bash
# Smoke-test all routes of the local production build; report console errors per route.
set -u
BASE=http://21.0.9.205:3100
LOG=/tmp/smoke.log
: > "$LOG"
r() { # path
  agent-browser open "$BASE$1" >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  sleep 1
  errs=$(agent-browser console 2>/dev/null | grep -c "\[error\]")
  title=$(agent-browser get title 2>/dev/null | head -1)
  echo "$1 | errors=$errs | $title" | tee -a "$LOG"
}
agent-browser set viewport 1440 900 >/dev/null
for p in / /courses /blog /about /contact /terms /privacy /cookies /dmca /verify \
         /become-instructor /testimonials /partners /donate /tools /ranking /premium \
         /faq /docs /lab /auth /wizard /offline /settings \
         /student/dashboard /instructor/dashboard /admin/dashboard \
         /organisation/dashboard /partner/dashboard; do
  r "$p"
done
echo "SMOKE DONE"
