from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os
import google.generativeai as genai
import json

load_dotenv()
app = Flask(__name__)
CORS(app)

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.5-pro')
# or:
# model = genai.GenerativeModel('gemini-2.5-flash-lite')
model = genai.GenerativeModel(
    model_name='gemini-2.5-pro',
    system_instruction=(
        "You are a helpful assistant. "
        "Always answer in a simple way, using short answers. "
        "Use at most 3 short sentences and avoid long explanations."
    )
)



@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.json
        message = data.get('message', '').strip()
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Generate response from Gemini
        response = model.generate_content(message)
        bot_response = response.text
        
        return jsonify({
            'response': bot_response,
            'success': True
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/')
def home():
    return "Chatbot Backend Running!"

if __name__ == '__main__':
    app.run(debug=True, port=5000)
