#!/bin/bash

echo "=== Dramain Aja - Deploy Version Config ke Firebase ==="
echo ""

# Check if firebase CLI is available
if ! command -v firebase &> /dev/null; then
    echo "Firebase CLI tidak ditemukan. Install dengan: npm install -g firebase-tools"
    exit 1
fi

# Deploy hanya folder dist ke Firebase Hosting
echo "Deploying ke Firebase Hosting..."
firebase deploy --only hosting

echo ""
echo "=== Deploy selesai! ==="
echo ""
echo "Langkah selanjutnya untuk FORCE UPDATE:"
echo "1. Edit file: dist/api/version.json"
echo "2. Set 'minimumVersion' ke versi baru (misal: 1.1.0)"
echo "3. Set 'forceUpdate' ke true"
echo "4. Isi 'downloadUrl' dengan link APK baru"
echo "5. Jalankan: ./scripts/deploy-version.sh"
