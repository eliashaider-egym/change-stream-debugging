#!/bin/bash

if [ -z "$1" ]; then
  echo "Usage: ./test-versions.sh <mongodb-version>"
  echo "Example: ./test-versions.sh 3.3.0-beta2"
  exit 1
fi

VERSION=$1

echo "Testing mongodb@$VERSION"
npm install mongodb@$VERSION --silent

node index.js > out/test.log 2>&1 &
PID=$!

sleep 10

docker stop mongodb-changestream-test > /dev/null 2>&1

sleep 20 

kill $PID 2>/dev/null
wait $PID 2>/dev/null

echo ""
if grep -q "EVENT TRIGGERED" out/test.log; then
  echo "✅ some event triggered"
else
  echo "❌ event NOT triggered"
fi

echo ""
echo "Full log saved to out/test.log"

docker start mongodb-changestream-test > /dev/null 2>&1
