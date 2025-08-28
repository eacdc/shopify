// AI Model configurations for image processing
const AI_MODELS = {
    // Stable Diffusion for image-to-image transformation
    STABLE_DIFFUSION: {
        id: "stability-ai/stable-diffusion:db21e45d3f7023abc2a46ee38a23973f6dce16bb082a930b0c49861f96d1e5bf",
        name: "Stable Diffusion",
        description: "Advanced image-to-image transformation with prompt guidance",
        params: {
            prompt: "A beautiful book cover with a child's face seamlessly integrated into the design, high quality, professional",
            num_inference_steps: 50,
            guidance_scale: 7.5,
            strength: 0.8
        }
    },
    
    // SDXL for higher quality image generation
    SDXL: {
        id: "stability-ai/sdxl:39ed52f2a78e934b3ba6e2a89f5b1c712de7dfea535525255b1aa35c5565e08b",
        name: "SDXL",
        description: "High-resolution image generation and transformation",
        params: {
            prompt: "Professional book cover design with integrated child portrait, high quality, seamless blending",
            num_inference_steps: 30,
            guidance_scale: 7.5,
            strength: 0.7
        }
    },
    
    // GFPGAN for face enhancement
    GFPGAN: {
        id: "tencentarc/gfpgan:9283608cc6b7be6b65a8e44983db012355fde4132009bf99d976b2f0896856a3",
        name: "GFPGAN",
        description: "Face enhancement and restoration",
        params: {
            version: "v1.4",
            scale: 2
        }
    },
    
    // Real-ESRGAN for image upscaling
    REAL_ESRGAN: {
        id: "nightmareai/real-esrgan:42fed1c4974146d4d2414e2be2c5277fb7e05efcc2ffb609eb376e7f1f018b65",
        name: "Real-ESRGAN",
        description: "High-quality image upscaling and enhancement",
        params: {
            scale: 2,
            face_enhance: true
        }
    },
    
    // InstructPix2Pix for instruction-based image editing
    INSTRUCT_PIX2PIX: {
        id: "timbrooks/instruct-pix2pix:30c1d0b916a6f8efce20493f5d61ee27491a2a604309c9f36c3c196466a0b4c4",
        name: "InstructPix2Pix",
        description: "Instruction-based image editing and composition",
        params: {
            instruction: "Integrate the child's face naturally into the book cover design",
            image_guidance_scale: 1.5,
            guidance_scale: 7.5
        }
    }
};

// Default model to use
const DEFAULT_MODEL = 'STABLE_DIFFUSION';

// Get model configuration
function getModelConfig(modelName = DEFAULT_MODEL) {
    return AI_MODELS[modelName] || AI_MODELS[DEFAULT_MODEL];
}

// Get all available models
function getAllModels() {
    return Object.keys(AI_MODELS).map(key => ({
        key,
        ...AI_MODELS[key]
    }));
}

module.exports = {
    AI_MODELS,
    DEFAULT_MODEL,
    getModelConfig,
    getAllModels
};
