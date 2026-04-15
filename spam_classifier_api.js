const express = require('express');
const { spawn } = require('child_process');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

/**
 * APPROACH: Python backend handles feature extraction + prediction
 * Node.js API layer calls Python service
 * 
 * Why: TfidfVectorizer isn't easily portable to Node.js
 * Loading pickled scikit-learn objects in Node is hacky
 * Python micro-service is cleaner + maintainable
 */

// Spawn Python process once on startup
let pythonProcess;
let isReady = false;

function initPythonBackend() {
  return new Promise((resolve, reject) => {
    // Use 'python' on Windows, 'python3' on Linux/Mac
    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    pythonProcess = spawn(pythonCmd, ['./spam_classifier_service.py']);
    
    pythonProcess.stdout.on('data', (data) => {
      const message = data.toString().trim();
      console.log(`[Python]: ${message}`);
      if (message.includes('Ready')) {
        isReady = true;
        resolve();
      }
    });
    
    pythonProcess.stderr.on('data', (data) => {
      // Log warnings but don't crash on them
      const message = data.toString().trim();
      if (message) {
        console.log(`[Python Warning]: ${message}`);
      }
    });
    
    pythonProcess.on('error', (err) => {
      console.error('Failed to spawn Python process:', err);
      reject(err);
    });
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: isReady ? 'ready' : 'initializing' });
});

// Prediction endpoint
app.post('/predict', (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ 
        error: 'text field is required and must be a string' 
      });
    }
    
    if (!isReady) {
      return res.status(503).json({ 
        error: 'Service not ready. Try again in a moment.' 
      });
    }
    
    // Send prediction request to Python
    pythonProcess.stdin.write(JSON.stringify({ text }) + '\n');
    
    // Listen for response (one-time)
    const responseHandler = (data) => {
      try {
        const result = JSON.parse(data.toString().trim());
        
        // Cleanup listener
        pythonProcess.stdout.removeListener('data', responseHandler);
        
        res.json({
          input_text: text,
          prediction: result.prediction === 0 ? 'spam' : 'ham',
          confidence: result.confidence,
          probability: {
            spam: result.probability[0],
            ham: result.probability[1]
          }
        });
      } catch (err) {
        pythonProcess.stdout.removeListener('data', responseHandler);
        res.status(500).json({ error: 'Failed to parse prediction result' });
      }
    };
    
    pythonProcess.stdout.once('data', responseHandler);
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('Shutting down...');
  if (pythonProcess) pythonProcess.kill();
  process.exit(0);
});

// Start server
const PORT = process.env.PORT || 3000;

initPythonBackend()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Spam Classifier API running on http://localhost:${PORT}`);
      console.log('POST /predict - Classify email text');
      console.log('GET /health - Service status');
    });
  })
  .catch((err) => {
    console.error('Failed to initialize:', err);
    process.exit(1);
  });