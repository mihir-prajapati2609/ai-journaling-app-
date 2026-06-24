import ollama
import json
import os
from typing import Dict, Any

class AIService:
    def __init__(self):
        self.model = os.getenv("LLM_MODEL", "llama3")
        self.base_url = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")

    async def analyze_journal_entry(self, text: str) -> Dict[str, Any]:
        """
        Performs a 3-layer analysis of a journal entry using Ollama.
        1. Summary
        2. Emotional Analysis
        3. Psychology Insight
        """
        prompt = f"""
        You are a deeply empathetic and wise psychological assistant. Analyze the following journal entry.
        Provide a response in JSON format with exactly these keys:
        - "summary": A brief, warm summary of what the user wrote.
        - "emotions": A list of strings representing the primary emotions detected.
        - "psychology_insight": A gentle psychological insight or reframing based on the text.
        - "detected_patterns": An empty list for now.
        
        Journal Entry:
        "{text}"
        
        JSON Output:
        """

        try:
            # We use ollama python client
            response = ollama.chat(
                model=self.model,
                messages=[{"role": "user", "content": prompt}],
                format="json"
            )
            
            content = response.get("message", {}).get("content", "{}")
            return json.loads(content)
            
        except Exception as e:
            print(f"Error communicating with Ollama: {e}")
            # Fallback response in case Ollama is not running
            return {
                "summary": "Could not analyze the entry at this time.",
                "emotions": [],
                "psychology_insight": "Your AI companion is currently resting.",
                "detected_patterns": []
            }
