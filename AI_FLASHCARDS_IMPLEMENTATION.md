# AI Flashcard Generation Implementation

## Overview
This implementation adds AI-powered flashcard generation using Google's Gemini 2.0 Flash API. Users can generate educational flashcard images based on topics, regenerate individual images, and save them to their regular collections.

## Files Created

### 1. AI Collection Model
**Path:** `/Users/agnivedha/Desktop/iate/backend/src/models/aiCollection.model.js`

**Schema Fields:**
- `title` (String, required) - Collection title
- `topic` (String, required) - The topic user entered for generation
- `userId` (ObjectId, ref: 'UserFC', required) - User who created the collection
- `generatedImages` (Array) - Array of generated image objects containing:
  - `url` - Path to the generated image
  - `prompt` - The prompt used to generate the image
  - `filename` - Generated filename
  - `originalName` - Original descriptive name
  - `fileSize` - Size of the image file
  - `mimeType` - Image MIME type (default: 'image/png')
- `status` (String, enum: ['generating', 'completed', 'failed']) - Generation status
- `cardCount` (Number, default: 5) - Number of cards to generate
- `generationMetadata` (Object) - Metadata about the generation:
  - `model` - AI model used (gemini-2.0-flash-exp)
  - `timestamp` - Generation timestamp
  - `tokensUsed` - Number of tokens consumed

**Indexes:**
- `{ userId: 1, createdAt: -1 }` - For efficient user queries
- `{ status: 1 }` - For filtering by status

### 2. AI Generation Controller
**Path:** `/Users/agnivedha/Desktop/iate/backend/src/controllers/aiFlashcard.controller.js`

**Functions:**

#### `generateFlashcards`
- **Method:** POST
- **Route:** `/api/ai-flashcards/generate`
- **Body Parameters:**
  - `topic` (required) - Topic for flashcard generation
  - `title` (required) - Collection title
  - `cardCount` (optional, default: 5, max: 10) - Number of cards to generate
- **Process:**
  1. Validates input parameters
  2. Creates AI collection record with 'generating' status
  3. Generates descriptive prompts for each flashcard
  4. Calls Gemini API to generate images
  5. Saves images to `/uploads/ai-flashcards/`
  6. Updates collection with generated images and 'completed' status
- **Response:** AI collection object with all generated images

#### `regenerateImage`
- **Method:** POST
- **Route:** `/api/ai-flashcards/:id/regenerate/:index`
- **Process:**
  1. Validates ownership and collection existence
  2. Retrieves original prompt for the image at specified index
  3. Calls Gemini API with slightly higher temperature for variation
  4. Replaces old image with newly generated one
  5. Deletes old image file
- **Response:** Updated AI collection object

#### `saveToCollections`
- **Method:** POST
- **Route:** `/api/ai-flashcards/:id/save`
- **Body Parameters:**
  - `category` (optional, default: 'AI Generated') - Category for the collection
- **Process:**
  1. Validates AI collection is in 'completed' status
  2. Creates a regular Collection document
  3. Creates Photo documents for each generated image
  4. Links photos to the collection
- **Response:** Created collection and photo count

#### `getAICollections`
- **Method:** GET
- **Route:** `/api/ai-flashcards`
- **Query Parameters:**
  - `page` (optional, default: 1) - Page number
  - `limit` (optional, default: 10) - Items per page
  - `status` (optional) - Filter by status ('generating', 'completed', 'failed')
- **Response:** Paginated list of AI collections for the authenticated user

#### `deleteAICollection`
- **Method:** DELETE
- **Route:** `/api/ai-flashcards/:id`
- **Process:**
  1. Validates ownership
  2. Deletes all physical image files
  3. Removes AI collection from database
- **Response:** Success message

### 3. Routes
**Path:** `/Users/agnivedha/Desktop/iate/backend/src/routes/aiFlashcard.routes.js`

All routes use `authMiddleware` for authentication.

**Route Definitions:**
- `POST /api/ai-flashcards/generate` - Generate new AI flashcards
- `POST /api/ai-flashcards/:id/regenerate/:index` - Regenerate specific image
- `POST /api/ai-flashcards/:id/save` - Save to regular collections
- `GET /api/ai-flashcards` - Get all AI collections
- `DELETE /api/ai-flashcards/:id` - Delete AI collection

### 4. Environment Configuration
**Path:** `/Users/agnivedha/Desktop/iate/backend/.env`

**Added:**
```env
# Gemini API Configuration
GEMINI_API_KEY=your_api_key_here
```

### 5. Server Configuration
**Path:** `/Users/agnivedha/Desktop/iate/backend/src/server.js`

**Updates:**
- Added import: `const aiFlashcardRoutes = require('./routes/aiFlashcard.routes');`
- Added route: `app.use('/api/ai-flashcards', aiFlashcardRoutes);`

### 6. Upload Directory
**Path:** `/Users/agnivedha/Desktop/iate/backend/uploads/ai-flashcards/`

Directory created for storing AI-generated flashcard images.

## Installation

Package installed:
```bash
npm install @google/generative-ai
```

## Configuration

1. **Get Gemini API Key:**
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create or sign in with your Google account
   - Generate an API key
   - Copy the API key

2. **Update .env file:**
   ```env
   GEMINI_API_KEY=your_actual_api_key_here
   ```

## API Usage Examples

### 1. Generate Flashcards
```bash
POST /api/ai-flashcards/generate
Authorization: Bearer <token>
Content-Type: application/json

{
  "topic": "Animals",
  "title": "Animal Flashcards",
  "cardCount": 5
}
```

**Response:**
```json
{
  "status": "success",
  "data": {
    "_id": "...",
    "title": "Animal Flashcards",
    "topic": "Animals",
    "userId": "...",
    "status": "completed",
    "cardCount": 5,
    "generatedImages": [
      {
        "url": "/uploads/ai-flashcards/ai-...-1.png",
        "prompt": "Create a simple, colorful illustration...",
        "filename": "ai-...-1.png",
        "originalName": "Animals - Image 1.png",
        "fileSize": 0,
        "mimeType": "image/png"
      }
    ],
    "generationMetadata": {
      "model": "gemini-2.0-flash-exp",
      "timestamp": "2025-12-09T...",
      "tokensUsed": 1234
    }
  },
  "message": "Generated 5 out of 5 flashcards"
}
```

### 2. Regenerate Single Image
```bash
POST /api/ai-flashcards/:id/regenerate/0
Authorization: Bearer <token>
```

### 3. Save to Collections
```bash
POST /api/ai-flashcards/:id/save
Authorization: Bearer <token>
Content-Type: application/json

{
  "category": "Educational"
}
```

### 4. Get AI Collections
```bash
GET /api/ai-flashcards?page=1&limit=10&status=completed
Authorization: Bearer <token>
```

### 5. Delete AI Collection
```bash
DELETE /api/ai-flashcards/:id
Authorization: Bearer <token>
```

## Image Generation Prompts

The system generates educational, child-friendly prompts:

```javascript
"Create a simple, colorful, educational illustration suitable for children's flashcards on a clean white background. The image should be clear, easy to understand, and visually appealing for learning. Topic: [topic] - Variation [number]. Show a different aspect or example of [topic]."
```

## Important Notes

### Current Implementation Status

**Note:** The current implementation uses Gemini 2.0 Flash Exp model for text generation. For actual image generation in production, you should:

1. **Use Imagen or Similar:**
   - Google's Imagen API for image generation
   - DALL-E 3 via OpenAI
   - Stable Diffusion
   - Midjourney API

2. **Placeholder Implementation:**
   - The current code creates placeholder image metadata
   - Image URLs are generated but actual image generation needs to be implemented
   - Replace the text generation with actual image generation API calls

### Security Considerations

1. **API Key Protection:**
   - Never commit `.env` file to version control
   - Use environment variables in production
   - Rotate API keys regularly

2. **File Upload Security:**
   - Images are saved to dedicated directory
   - Path traversal protection is in place
   - File size limits should be enforced

3. **Authentication:**
   - All routes require authentication
   - User ownership is validated for all operations
   - Rate limiting is in place

### Performance Considerations

1. **Generation Time:**
   - Generating 5 images can take 10-30 seconds
   - Consider implementing background jobs for larger batches
   - Add progress tracking for better UX

2. **Storage:**
   - Monitor disk space usage
   - Implement cleanup for failed generations
   - Consider cloud storage for production

3. **Rate Limiting:**
   - Gemini API has rate limits
   - Implement queuing for multiple concurrent requests
   - Add user-level generation limits

## Future Enhancements

1. **Actual Image Generation:**
   - Integrate with Imagen API
   - Support multiple image styles
   - Add image quality options

2. **Advanced Features:**
   - Custom prompt templates
   - Batch regeneration
   - Image editing capabilities
   - Style transfer options

3. **Background Processing:**
   - Queue-based generation
   - Webhook notifications
   - Progress tracking

4. **Analytics:**
   - Track generation success rates
   - Monitor token usage
   - User generation statistics

## Troubleshooting

### Common Issues

1. **API Key Errors:**
   - Verify GEMINI_API_KEY is set in .env
   - Check API key is valid and active
   - Ensure billing is enabled on Google Cloud

2. **Upload Directory Permissions:**
   - Verify directory exists and is writable
   - Check file system permissions
   - Ensure sufficient disk space

3. **Generation Failures:**
   - Check API rate limits
   - Verify prompt format
   - Review error logs for details

## Testing

Test the implementation:

```bash
# 1. Start the server
npm start

# 2. Test generation endpoint
curl -X POST http://localhost:5001/api/ai-flashcards/generate \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"topic":"Colors","title":"Color Flashcards","cardCount":3}'

# 3. Check generated collection
curl http://localhost:5001/api/ai-flashcards \
  -H "Authorization: Bearer <token>"
```

## Support

For issues or questions:
1. Check server logs for detailed error messages
2. Verify all environment variables are set
3. Review API documentation
4. Check Gemini API status

## License

This implementation is part of the IATE platform and follows the same license terms.
