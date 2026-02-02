#!/bin/bash
# Test institution logo upload endpoint directly

echo "Testing Institution Logo Upload Endpoint"
echo "========================================="
echo ""

# You'll need to replace these:
# 1. TOKEN - Get from browser localStorage (auth_token)
# 2. INSTITUTION_ID - Use one of your existing institution IDs
# 3. IMAGE_PATH - Path to a test image

TOKEN="YOUR_AUTH_TOKEN_HERE"
INSTITUTION_ID="682ae230e3087b67e9bb9fdf"  # Replace with actual ID
IMAGE_PATH="./test-image.jpg"  # Create or use an existing image

# Check if image exists
if [ ! -f "$IMAGE_PATH" ]; then
    echo "❌ Test image not found at: $IMAGE_PATH"
    echo "Please create a test image or update IMAGE_PATH variable"
    exit 1
fi

echo "📤 Uploading logo for institution: $INSTITUTION_ID"
echo "📁 Image: $IMAGE_PATH"
echo ""

# Make the upload request
curl -X POST http://localhost:5001/api/institutions/upload-logo \
  -H "Authorization: Bearer $TOKEN" \
  -F "logo=@$IMAGE_PATH" \
  -F "institutionId=$INSTITUTION_ID" \
  -v

echo ""
echo ""
echo "Check backend terminal for logs starting with '=== UPLOAD LOGO START ==='"
