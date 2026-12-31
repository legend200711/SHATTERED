#!/bin/sh
{ cat p0.js p1.js p2.js p3.js; echo 'const D={};'; cat d*.js pz.js; } > film.js && node --check film.js
