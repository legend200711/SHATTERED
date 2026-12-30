#!/bin/sh
# Usage: ticket.sh episode.mp4 name   -> prints the ticket to save as admin/program-ticket.json, keeps its key in ./ticket.txt
# Add the number of pieces as a third word to join pieces that are already uploaded, see README.md
# Then:  curl -X PUT -H "X-Ticket: $(cat ticket.txt)" -H "Content-Type: video/mp4" -T episode.mp4 https://shattered-pwa.nthntjrn.workers.dev/api/program/name
set -e
umask 077; openssl rand -hex 32 | tr -d '\n' > ticket.txt
printf '{"token":"%s","name":"%s","size":%s,"sha256":"%s","expires":%s%s}\n' "$(sha256sum < ticket.txt | cut -d' ' -f1)" "$2" "$(wc -c < "$1" | tr -d ' ')" "$(sha256sum < "$1" | cut -d' ' -f1)" "$(( ($(date +%s) + 1800) * 1000 ))" "${3:+,\"join\":$3}"
