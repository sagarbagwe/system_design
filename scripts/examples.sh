#!/usr/bin/env bash
set -eu
out=".example-build"
mkdir -p "$out"
if command -v javac >/dev/null; then javac -d "$out" examples/*.java
else java com.sun.tools.javac.Main -d "$out" examples/*.java
fi
for file in examples/*.java; do
  class=$(basename "$file" .java)
  java -ea -cp "$out" "$class"
  echo "PASS $class.java"
done
for file in examples/*.go; do
  go run "$file"
  echo "PASS $file"
done
