const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const Replicate = require('replicate');
const FormData = require('form-data');
const axios = require('axios');
const { getModelConfig, getAllModels } = require('./config/ai-models');

const app = express();
const PORT = process.env.PORT || 3000;

// Handle Render's environment
const isProduction = process.env.NODE_ENV === 'production';

// Initialize Replicate client
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN,
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
const processedDir = path.join(__dirname, 'processed');

if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(processedDir)) {
    fs.mkdirSync(processedDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
    },
    fileFilter: function (req, file, cb) {
        // Check if file is an image
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed!'), false);
        }
    }
});

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Upload and process images
app.post('/api/process-images', upload.fields([
    { name: 'coverTemplate', maxCount: 1 },
    { name: 'childFace', maxCount: 1 }
]), async (req, res) => {
    try {
        if (!req.files || !req.files.coverTemplate || !req.files.childFace) {
            return res.status(400).json({ 
                error: 'Both cover template and child face images are required' 
            });
        }

        const coverTemplatePath = req.files.coverTemplate[0].path;
        const childFacePath = req.files.childFace[0].path;
        const modelType = req.body.modelType || 'STABLE_DIFFUSION'; // Allow model selection
        
        // Generate unique filename for processed image
        const processedFilename = `processed-${Date.now()}.png`;
        const processedPath = path.join(processedDir, processedFilename);

        // Process images using AI or traditional method
        await processImages(coverTemplatePath, childFacePath, processedPath, modelType);

        // Return the processed image URL
        const processedImageUrl = `/api/processed/${processedFilename}`;
        
        res.json({
            success: true,
            processedImageUrl: processedImageUrl,
            message: 'Images processed successfully',
            modelUsed: modelType
        });

    } catch (error) {
        console.error('Error processing images:', error);
        res.status(500).json({ 
            error: 'Failed to process images',
            details: error.message 
        });
    }
});

// Get available AI models
app.get('/api/models', (req, res) => {
    try {
        const models = getAllModels();
        res.json({
            success: true,
            models: models
        });
    } catch (error) {
        res.status(500).json({ 
            error: 'Failed to fetch models',
            details: error.message 
        });
    }
});

// Test function to combine two images (simple compositing)
app.post('/api/test-combine', upload.fields([
    { name: 'image1', maxCount: 1 },
    { name: 'image2', maxCount: 1 }
]), async (req, res) => {
    try {
        if (!req.files || !req.files.image1 || !req.files.image2) {
            return res.status(400).json({ 
                error: 'Both images are required' 
            });
        }

        const image1Path = req.files.image1[0].path;
        const image2Path = req.files.image2[0].path;
        
        // Generate unique filename for combined image
        const combinedFilename = `combined-${Date.now()}.png`;
        const combinedPath = path.join(processedDir, combinedFilename);

        // Simple image combination using Sharp
        await combineImages(image1Path, image2Path, combinedPath);

        // Return the combined image URL
        const combinedImageUrl = `/api/processed/${combinedFilename}`;
        
        res.json({
            success: true,
            combinedImageUrl: combinedImageUrl,
            message: 'Images combined successfully'
        });

    } catch (error) {
        console.error('Error combining images:', error);
        res.status(500).json({ 
            error: 'Failed to combine images',
            details: error.message 
        });
    }
});

// Serve processed images
app.get('/api/processed/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(processedDir, filename);
    
    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: 'Processed image not found' });
    }
});

// AI Image processing function using Replicate
async function processImagesWithAI(coverTemplatePath, childFacePath, outputPath, modelType = 'STABLE_DIFFUSION') {
    try {
        // Convert images to base64 for API
        const coverTemplateBuffer = fs.readFileSync(coverTemplatePath);
        const childFaceBuffer = fs.readFileSync(childFacePath);
        
        const coverTemplateBase64 = coverTemplateBuffer.toString('base64');
        const childFaceBase64 = childFaceBuffer.toString('base64');

        // Get model configuration
        const modelConfig = getModelConfig(modelType);
        console.log(`Using AI model: ${modelConfig.name}`);

        // Prepare input parameters based on model type
        let inputParams = {
            ...modelConfig.params
        };

        // Add image data based on model requirements
        if (modelType === 'STABLE_DIFFUSION' || modelType === 'SDXL') {
            inputParams.image = `data:image/png;base64,${coverTemplateBase64}`;
            inputParams.mask = `data:image/png;base64,${childFaceBase64}`;
        } else if (modelType === 'GFPGAN') {
            inputParams.img = `data:image/png;base64,${coverTemplateBase64}`;
        } else if (modelType === 'INSTRUCT_PIX2PIX') {
            inputParams.image = `data:image/png;base64,${coverTemplateBase64}`;
        }

        // Run the AI model
        const output = await replicate.run(modelConfig.id, {
            input: inputParams
        });

        // Download the processed image
        const response = await axios({
            method: 'GET',
            url: output,
            responseType: 'arraybuffer'
        });

        // Save the processed image
        fs.writeFileSync(outputPath, response.data);
        console.log(`AI processing completed with ${modelConfig.name}`);

    } catch (error) {
        console.error('AI processing error:', error);
        // Fallback to traditional processing if AI fails
        await processImagesTraditional(coverTemplatePath, childFacePath, outputPath);
    }
}

// Simple image combination function for testing
async function combineImages(image1Path, image2Path, outputPath) {
    try {
        // Load the first image (background)
        const background = sharp(image1Path);
        
        // Get background dimensions
        const backgroundMetadata = await background.metadata();
        
        // Load and resize second image to fit on the first
        const overlay = sharp(image2Path)
            .resize(200, 200, { // Adjust size as needed
                fit: 'cover',
                position: 'center'
            })
            .png();

        // Composite the second image onto the first
        await background
            .composite([{
                input: await overlay.toBuffer(),
                left: 100, // Adjust horizontal position
                top: 150   // Adjust vertical position
            }])
            .png()
            .toFile(outputPath);

        console.log('Images combined successfully');

    } catch (error) {
        throw new Error(`Image combination failed: ${error.message}`);
    }
}

// Traditional image processing function (fallback)
async function processImagesTraditional(coverTemplatePath, childFacePath, outputPath) {
    try {
        // Load the cover template
        const coverTemplate = sharp(coverTemplatePath);
        
        // Get cover template dimensions
        const coverMetadata = await coverTemplate.metadata();
        
        // Load and resize child's face to fit on the cover
        // You can adjust the size and position as needed
        const childFace = sharp(childFacePath)
            .resize(200, 200, { // Adjust size as needed
                fit: 'cover',
                position: 'center'
            })
            .png();

        // Composite the child's face onto the cover template
        // You can adjust the position (left, top) as needed
        await coverTemplate
            .composite([{
                input: await childFace.toBuffer(),
                left: 100, // Adjust horizontal position
                top: 150   // Adjust vertical position
            }])
            .png()
            .toFile(outputPath);

    } catch (error) {
        throw new Error(`Image processing failed: ${error.message}`);
    }
}

// Enhanced AI processing with multiple model options
async function processImages(coverTemplatePath, childFacePath, outputPath, modelType = 'STABLE_DIFFUSION') {
    try {
        // Check if AI processing is available
        if (process.env.REPLICATE_API_TOKEN) {
            console.log('Using AI image processing...');
            await processImagesWithAI(coverTemplatePath, childFacePath, outputPath, modelType);
        } else {
            console.log('Using traditional image processing...');
            await processImagesTraditional(coverTemplatePath, childFacePath, outputPath);
        }
    } catch (error) {
        console.error('Processing error:', error);
        // Final fallback to traditional processing
        await processImagesTraditional(coverTemplatePath, childFacePath, outputPath);
    }
}

// Error handling middleware
app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: 'File too large. Maximum size is 10MB.' });
        }
    }
    
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Uploads directory: ${uploadsDir}`);
    console.log(`Processed images directory: ${processedDir}`);
});
