// server/src/controllers/aiFlashcard.controller.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { AICollection } = require('../models/aiCollection.model');
const { Collection } = require('../models/collection.model');
const { Photo } = require('../models/photo.model');
const path = require('path');
const fs = require('fs').promises;
const fsSync = require('fs');
const { createCanvas, loadImage, registerFont } = require('canvas');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper function to ensure directory exists
const ensureDirectoryExists = async (dirPath) => {
  try {
    await fs.access(dirPath);
  } catch (error) {
    await fs.mkdir(dirPath, { recursive: true });
    console.log('Created directory:', dirPath);
  }
};

// Helper function to save base64 image to file
const saveBase64Image = async (base64Data, filename, uploadDir) => {
  const buffer = Buffer.from(base64Data, 'base64');
  const filepath = path.join(uploadDir, filename);
  await fs.writeFile(filepath, buffer);
  return filepath;
};

// Generate actual flashcard image using canvas
const generateFlashcardImage = async (topic, index, uploadDir) => {
  const canvas = createCanvas(800, 600);
  const ctx = canvas.getContext('2d');

  // Color palette for variety
  const colors = [
    { bg: '#FEEBC8', text: '#DD6B20', accent: '#ED8936' }, // Orange
    { bg: '#C6F6D5', text: '#276749', accent: '#38A169' }, // Green
    { bg: '#BEE3F8', text: '#2C5282', accent: '#3182CE' }, // Blue
    { bg: '#FED7D7', text: '#9B2C2C', accent: '#E53E3E' }, // Red
    { bg: '#E9D8FD', text: '#553C9A', accent: '#805AD5' }, // Purple
    { bg: '#FED7E2', text: '#97266D', accent: '#D53F8C' }, // Pink
    { bg: '#FEFCBF', text: '#744210', accent: '#D69E2E' }, // Yellow
    { bg: '#C4F1F9', text: '#086F83', accent: '#0BC5EA' }, // Cyan
  ];

  const colorScheme = colors[index % colors.length];

  // Background
  ctx.fillStyle = colorScheme.bg;
  ctx.fillRect(0, 0, 800, 600);

  // Border
  ctx.strokeStyle = colorScheme.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 780, 580);

  // Topic text with background
  ctx.fillStyle = 'white';
  ctx.fillRect(50, 200, 700, 200);

  // Text shadow for depth
  ctx.shadowColor = 'rgba(0,0,0,0.1)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 2;
  ctx.shadowOffsetY = 2;

  // Topic title
  ctx.fillStyle = colorScheme.text;
  ctx.font = 'bold 72px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Word wrap the topic text if too long
  const maxWidth = 650;
  const words = topic.split(' ');
  let lines = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const testLine = currentLine + ' ' + words[i];
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);

  // Draw the lines
  const lineHeight = 80;
  const startY = 300 - ((lines.length - 1) * lineHeight) / 2;

  lines.forEach((line, i) => {
    ctx.fillText(line, 400, startY + (i * lineHeight));
  });

  // Reset shadow
  ctx.shadowColor = 'transparent';

  // Small label at bottom
  ctx.font = 'normal 24px Arial, sans-serif';
  ctx.fillStyle = colorScheme.accent;
  ctx.fillText(`Flashcard ${index + 1}`, 400, 550);

  // Add decorative elements
  ctx.fillStyle = colorScheme.accent;
  ctx.beginPath();
  ctx.arc(80, 80, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(720, 80, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(80, 520, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(720, 520, 30, 0, Math.PI * 2);
  ctx.fill();

  // Save the image
  const filename = `ai-${Date.now()}-${index + 1}.png`;
  const filepath = path.join(uploadDir, filename);

  const buffer = canvas.toBuffer('image/png');
  await fs.writeFile(filepath, buffer);

  return {
    filename,
    filepath,
    fileSize: buffer.length
  };
};

// Generate descriptive prompts for flashcard topics
const generateFlashcardPrompts = (topic, count = 5) => {
  const basePrompt = `Create a simple, colorful, educational illustration suitable for children's flashcards on a clean white background. The image should be clear, easy to understand, and visually appealing for learning.`;

  // For now, we'll generate variations of the topic
  // In a production environment, you might want to use AI to generate more specific items
  const prompts = [];
  for (let i = 1; i <= count; i++) {
    prompts.push({
      text: `${basePrompt} Topic: ${topic} - Variation ${i}. Show a different aspect or example of ${topic}.`,
      label: `${topic} - Image ${i}`
    });
  }

  return prompts;
};

/**
 * Generate flashcards using Gemini API
 */
const generateFlashcards = async (req, res) => {
  try {
    const { topic, title, cardCount = 5 } = req.body;
    const userId = req.user.id;

    console.log('Generating AI flashcards:', {
      topic,
      title,
      cardCount,
      userId
    });

    // Validate input
    if (!topic || topic.trim() === '') {
      return res.status(400).json({
        status: 'error',
        message: 'Topic is required'
      });
    }

    // Use topic as title if title is not provided
    const collectionTitle = (title && title.trim()) || topic.trim();

    // Validate cardCount
    const count = Math.min(Math.max(parseInt(cardCount) || 5, 1), 10);

    // Create AI collection record
    const aiCollection = await AICollection.create({
      title: collectionTitle,
      topic: topic.trim(),
      userId,
      cardCount: count,
      status: 'generating',
      generatedImages: [],
      generationMetadata: {
        model: 'canvas-image-generator',
        timestamp: new Date()
      }
    });

    // Ensure upload directory exists
    const uploadDir = path.join(__dirname, '../../uploads/ai-flashcards');
    await ensureDirectoryExists(uploadDir);

    // Generate images using canvas
    const generatedImages = [];

    // Generate images one by one
    for (let i = 0; i < count; i++) {
      try {
        console.log(`Generating image ${i + 1}/${count}...`);

        // Generate actual flashcard image using canvas
        const imageData = await generateFlashcardImage(topic, i, uploadDir);

        const originalName = `${topic} - Card ${i + 1}.png`;
        const promptText = `Flashcard ${i + 1} for topic: ${topic}`;

        // Store image data
        generatedImages.push({
          url: `/uploads/ai-flashcards/${imageData.filename}`,
          prompt: promptText,
          filename: imageData.filename,
          originalName,
          fileSize: imageData.fileSize,
          mimeType: 'image/png'
        });

        console.log(`Image ${i + 1} generated successfully`);

      } catch (imageError) {
        console.error(`Error generating image ${i + 1}:`, imageError);
        // Continue with other images even if one fails
        generatedImages.push({
          url: '',
          prompt: `Flashcard ${i + 1} for topic: ${topic}`,
          filename: '',
          originalName: `${topic} - Card ${i + 1}.png`,
          fileSize: 0,
          mimeType: 'image/png',
          error: imageError.message
        });
      }
    }

    // Update AI collection with generated images
    aiCollection.generatedImages = generatedImages;
    aiCollection.status = generatedImages.length > 0 ? 'completed' : 'failed';
    aiCollection.generationMetadata.tokensUsed = 0; // Canvas generation doesn't use tokens
    await aiCollection.save();

    console.log('AI flashcards generation completed:', {
      id: aiCollection._id,
      successCount: generatedImages.filter(img => img.url).length,
      totalCount: count
    });

    res.status(201).json({
      status: 'success',
      aiCollection: aiCollection,
      message: `Generated ${generatedImages.filter(img => img.url).length} out of ${count} flashcards`
    });

  } catch (error) {
    console.error('Error generating AI flashcards:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error generating flashcards',
      error: error.message
    });
  }
};

/**
 * Regenerate a single image by index
 */
const regenerateImage = async (req, res) => {
  try {
    const { id, index } = req.params;
    const userId = req.user.id;

    console.log('Regenerating image:', { id, index, userId });

    const aiCollection = await AICollection.findById(id);

    if (!aiCollection) {
      return res.status(404).json({
        status: 'error',
        message: 'AI collection not found'
      });
    }

    // Check ownership
    if (aiCollection.userId.toString() !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to modify this collection'
      });
    }

    const imageIndex = parseInt(index);
    if (imageIndex < 0 || imageIndex >= aiCollection.generatedImages.length) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid image index'
      });
    }

    const uploadDir = path.join(__dirname, '../../uploads/ai-flashcards');
    await ensureDirectoryExists(uploadDir);

    console.log(`Regenerating image at index ${imageIndex}...`);

    // Delete old file if it exists
    const oldFilename = aiCollection.generatedImages[imageIndex].filename;
    if (oldFilename) {
      const oldFilepath = path.join(uploadDir, oldFilename);
      try {
        await fs.unlink(oldFilepath);
        console.log('Deleted old image file:', oldFilepath);
      } catch (err) {
        console.error('Error deleting old file:', err);
      }
    }

    // Generate new flashcard image using canvas
    const imageData = await generateFlashcardImage(aiCollection.topic, imageIndex, uploadDir);

    const originalName = `${aiCollection.topic} - Card ${imageIndex + 1}.png`;
    const promptText = `Flashcard ${imageIndex + 1} for topic: ${aiCollection.topic}`;

    // Update image data
    aiCollection.generatedImages[imageIndex] = {
      url: `/uploads/ai-flashcards/${imageData.filename}`,
      prompt: promptText,
      filename: imageData.filename,
      originalName,
      fileSize: imageData.fileSize,
      mimeType: 'image/png'
    };

    await aiCollection.save();

    console.log('Image regenerated successfully');

    res.status(200).json({
      status: 'success',
      aiCollection: aiCollection,
      message: 'Image regenerated successfully'
    });

  } catch (error) {
    console.error('Error regenerating image:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error regenerating image',
      error: error.message
    });
  }
};

/**
 * Save AI collection to regular Collection and Photo schemas
 */
const saveToCollections = async (req, res) => {
  try {
    const { id } = req.params;
    const { category = 'AI Generated' } = req.body;
    const userId = req.user.id;

    console.log('Saving AI collection to regular collections:', { id, userId });

    const aiCollection = await AICollection.findById(id);

    if (!aiCollection) {
      return res.status(404).json({
        status: 'error',
        message: 'AI collection not found'
      });
    }

    // Check ownership
    if (aiCollection.userId.toString() !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to save this collection'
      });
    }

    if (aiCollection.status !== 'completed') {
      return res.status(400).json({
        status: 'error',
        message: 'AI collection is not ready to be saved'
      });
    }

    // Create regular collection
    const collection = await Collection.create({
      title: aiCollection.title,
      description: `AI-generated flashcards about: ${aiCollection.topic}`,
      category: category.trim(),
      userId,
      cardCount: aiCollection.generatedImages.filter(img => img.url).length,
      photoOrder: []
    });

    console.log('Created regular collection:', collection._id);

    // Create photos for each generated image
    const photoIds = [];
    for (const image of aiCollection.generatedImages) {
      if (image.url) {
        const photo = await Photo.create({
          title: image.originalName.replace('.png', ''),
          description: `Generated from prompt: ${image.prompt}`,
          url: image.url,
          collectionId: collection._id,
          filename: image.filename,
          originalName: image.originalName,
          fileSize: image.fileSize,
          mimeType: image.mimeType
        });
        photoIds.push(photo._id);
      }
    }

    // Update collection with photo order
    collection.photoOrder = photoIds;
    await collection.save();

    console.log(`Created ${photoIds.length} photos in collection`);

    res.status(201).json({
      status: 'success',
      data: {
        collection,
        photosCreated: photoIds.length
      },
      message: 'AI collection saved to regular collections successfully'
    });

  } catch (error) {
    console.error('Error saving to collections:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error saving to collections',
      error: error.message
    });
  }
};

/**
 * Get all AI-generated collections for a user
 */
const getAICollections = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const skip = (page - 1) * limit;

    console.log('Fetching AI collections:', {
      userId,
      status,
      page,
      limit
    });

    // Build query filter
    const filter = { userId };

    if (status && ['generating', 'completed', 'failed'].includes(status)) {
      filter.status = status;
    }

    // Get total count for pagination
    const totalCollections = await AICollection.countDocuments(filter);

    // Fetch collections with pagination
    const collections = await AICollection.find(filter)
      .select('title topic status cardCount generatedImages generationMetadata createdAt updatedAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log('Retrieved AI collections:', collections.length);

    res.status(200).json({
      status: 'success',
      aiCollections: collections,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCollections / limit),
        totalItems: totalCollections,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching AI collections:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching AI collections'
    });
  }
};

/**
 * Delete an AI collection
 */
const deleteAICollection = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    console.log('Deleting AI collection:', { id, userId });

    const aiCollection = await AICollection.findById(id);

    if (!aiCollection) {
      return res.status(404).json({
        status: 'error',
        message: 'AI collection not found'
      });
    }

    // Check ownership
    if (aiCollection.userId.toString() !== userId) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to delete this collection'
      });
    }

    // Delete physical files
    const uploadDir = path.join(__dirname, '../../uploads/ai-flashcards');

    for (const image of aiCollection.generatedImages) {
      if (image.filename) {
        const filepath = path.join(uploadDir, image.filename);
        try {
          await fs.unlink(filepath);
          console.log('Deleted file:', filepath);
        } catch (err) {
          console.error('Error deleting file:', filepath, err);
        }
      }
    }

    // Delete the collection
    await AICollection.findByIdAndDelete(id);

    console.log('AI collection deleted successfully:', id);

    res.status(200).json({
      status: 'success',
      message: 'AI collection deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting AI collection:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting AI collection'
    });
  }
};

module.exports = {
  generateFlashcards,
  regenerateImage,
  saveToCollections,
  getAICollections,
  deleteAICollection
};
