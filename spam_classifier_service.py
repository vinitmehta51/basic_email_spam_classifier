#!/usr/bin/env python3
"""
Spam Classifier Backend Service
Handles TF-IDF feature extraction + LogisticRegression prediction
Communicates with Node.js via stdin/stdout
"""

import sys
import json
import pickle
import numpy as np

# Load pickled objects
print("Loading model and feature extractor...")
try:
    model = pickle.load(open("logistic_regression.pkl", "rb"))
    feature_extractor = pickle.load(open("feature_extraction.pkl", "rb"))
    print("Ready")  # Signal to Node.js that we're ready
    sys.stdout.flush()
except FileNotFoundError as e:
    print(f"Error: {e}", file=sys.stderr)
    sys.exit(1)

def classify_email(text):
    """
    Classify email text as spam (0) or ham (1)
    
    Args:
        text: Email message to classify
    
    Returns:
        dict with prediction and probability
    """
    try:
        # Step 1: Extract TF-IDF features from text
        features = feature_extractor.transform([text])  # Returns sparse matrix
        
        # Step 2: Get prediction
        prediction = model.predict(features)[0]  # Class label (0 or 1)
        
        # Step 3: Get prediction probabilities
        probabilities = model.predict_proba(features)[0]  # [spam_prob, ham_prob]
        
        return {
            'prediction': int(prediction),
            'probability': probabilities.tolist(),
            'success': True
        }
    
    except Exception as e:
        return {
            'error': str(e),
            'success': False
        }

# Main loop: listen for predictions from Node.js
print("\nListening for prediction requests...", file=sys.stderr)
sys.stderr.flush()

while True:
    try:
        # Read JSON request from Node.js
        line = sys.stdin.readline()
        
        if not line:
            break  # EOF
        
        request = json.loads(line.strip())
        text = request.get('text', '')
        
        # Classify
        result = classify_email(text)
        
        # Send result back to Node.js
        print(json.dumps(result))
        sys.stdout.flush()
    
    except json.JSONDecodeError:
        print(json.dumps({'error': 'Invalid JSON', 'success': False}))
        sys.stdout.flush()
    except Exception as e:
        print(json.dumps({'error': str(e), 'success': False}))
        sys.stdout.flush()