#!/bin/bash
# Monitor uploads directory for new files

echo "Monitoring uploads directory for institution logos..."
echo "Press Ctrl+C to stop"
echo ""

while true; do
    clear
    echo "=== Latest Files in uploads/ ==="
    ls -lt uploads/ | grep "institution_logo" | head -5
    echo ""
    echo "=== All Institution Logo Files Count ==="
    ls -1 uploads/institution_logo* 2>/dev/null | wc -l
    echo ""
    echo "Last checked: $(date)"
    sleep 2
done
