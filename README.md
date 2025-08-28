# Custom Book Cover Generator Backend

A Node.js/Express backend application for processing custom book covers by combining cover templates with children's face images.

## Features

- **File Upload**: Handle cover template and child face image uploads
- **AI Image Processing**: Use advanced AI models for intelligent image composition
- **Multiple AI Models**: Choose from Stable Diffusion, SDXL, GFPGAN, and more
- **Traditional Processing**: Fallback to Sharp library for basic compositing
- **Preview Generation**: Generate and serve processed image previews
- **Error Handling**: Comprehensive error handling and validation
- **CORS Support**: Cross-origin resource sharing enabled
- **File Size Limits**: 10MB maximum file size per upload

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)
- Replicate API account (for AI processing)

## Installation

1. **Clone or download the project files**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   # Copy the example environment file
   cp env.example .env
   
   # Edit .env and add your Replicate API token
   # Get your token from: https://replicate.com/account/api-tokens
   ```

4. **Start the server**:
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Access the application**:
   - Open your browser and go to `http://localhost:3000`
   - The application will be available at the root URL

## API Endpoints

### POST `/api/process-images`
Processes uploaded images and generates a custom book cover using AI or traditional methods.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `coverTemplate`: Cover template image file
  - `childFace`: Child's face image file
  - `modelType`: AI model to use (optional, defaults to 'STABLE_DIFFUSION')

**Response:**
```json
{
  "success": true,
  "processedImageUrl": "/api/processed/processed-1234567890.png",
  "message": "Images processed successfully",
  "modelUsed": "STABLE_DIFFUSION"
}
```

### GET `/api/models`
Returns available AI models for image processing.

**Response:**
```json
{
  "success": true,
  "models": [
    {
      "key": "STABLE_DIFFUSION",
      "name": "Stable Diffusion",
      "description": "Advanced image-to-image transformation with prompt guidance"
    }
  ]
}
```

### GET `/api/processed/:filename`
Serves processed images.

**Request:**
- Method: `GET`
- URL: `/api/processed/{filename}`

**Response:**
- Image file (PNG format)

## File Structure

```
├── server.js              # Main Express server
├── package.json           # Dependencies and scripts
├── public/
│   └── index.html         # Frontend interface
├── uploads/               # Temporary uploaded files (auto-created)
├── processed/             # Generated images (auto-created)
└── README.md             # This file
```

## Configuration

### Environment Variables
- `PORT`: Server port (default: 3000)
- `REPLICATE_API_TOKEN`: Your Replicate API token for AI processing
- `DEBUG`: Enable debug logging (true/false)

### AI Models Available
The application supports multiple AI models for image processing:

1. **Stable Diffusion**: Advanced image-to-image transformation with prompt guidance
2. **SDXL**: High-resolution image generation and transformation
3. **GFPGAN**: Face enhancement and restoration
4. **InstructPix2Pix**: Instruction-based image editing and composition
5. **Real-ESRGAN**: High-quality image upscaling and enhancement

### Image Processing Settings
You can customize the image processing in `server.js` and `config/ai-models.js`:

```javascript
// Adjust child face size
.resize(200, 200, {
    fit: 'cover',
    position: 'center'
})

// Adjust position on cover template
.composite([{
    input: await childFace.toBuffer(),
    left: 100,  // Horizontal position
    top: 150    // Vertical position
}])
```

## Usage

1. **Upload Cover Template**: Select a book cover template image
2. **Upload Child's Face**: Select a photo of the child's face
3. **Choose AI Model**: Select the AI processing model you want to use
4. **Generate Preview**: Click the button to process and generate the custom cover
5. **View Result**: The processed image will appear in the preview area

### AI Model Selection
- **Stable Diffusion**: Best for general image composition and blending
- **SDXL**: Higher quality results but slower processing
- **GFPGAN**: Specialized for face enhancement and restoration
- **InstructPix2Pix**: Good for instruction-based editing
- **Real-ESRGAN**: Best for upscaling and enhancing image quality

## Error Handling

The application handles various error scenarios:
- Missing files
- Invalid file types (non-images)
- File size limits (10MB)
- Image processing errors
- Server errors

## Security Features

- File type validation (images only)
- File size limits
- Unique filename generation
- Input sanitization

## Development

### Running in Development Mode
```bash
npm run dev
```
This uses nodemon for automatic server restart on file changes.

### Adding New Features
1. The main server logic is in `server.js`
2. Frontend interface is in `public/index.html`
3. Image processing logic is in the `processImages()` function

## Troubleshooting

### Common Issues

1. **Port already in use**:
   - Change the PORT environment variable
   - Or kill the process using the port

2. **Sharp installation issues**:
   - On Windows, you might need Visual Studio Build Tools
   - Try: `npm install --global windows-build-tools`

3. **AI processing issues**:
   - Ensure your Replicate API token is valid
   - Check your internet connection
   - Verify the API token is set in your `.env` file

4. **Permission errors**:
   - Ensure the application has write permissions for the uploads and processed directories

### Logs
Check the console output for detailed error messages and processing information.

## License

MIT License - feel free to use and modify as needed.
