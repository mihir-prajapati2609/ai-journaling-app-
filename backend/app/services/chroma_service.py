import chromadb
from chromadb.config import Settings
import os

class ChromaService:
    def __init__(self):
        # Initialize ChromaDB client (local persistent storage)
        db_path = os.path.join(os.getcwd(), "chroma_data")
        self.client = chromadb.PersistentClient(path=db_path)
        
        # We will use Nomics embed model or Ollama directly for embeddings
        # For simplicity with Chroma's default or custom Ollama embedding function
        self.collection_name = "soulbook_entries"
        
        try:
            self.collection = self.client.get_or_create_collection(name=self.collection_name)
        except Exception as e:
            print(f"Failed to initialize Chroma collection: {e}")

    async def ingest_entry(self, entry_id: str, user_id: str, text: str, metadata: dict = None):
        """Adds a journal entry to the vector database."""
        if metadata is None:
            metadata = {}
            
        # Add user_id to metadata for filtering
        metadata["user_id"] = user_id
        
        self.collection.add(
            documents=[text],
            metadatas=[metadata],
            ids=[entry_id]
        )
        return True

    async def semantic_search(self, user_id: str, query: str, limit: int = 5):
        """Searches for journal entries semantically, filtered by user_id."""
        try:
            results = self.collection.query(
                query_texts=[query],
                n_results=limit,
                where={"user_id": user_id}
            )
            
            formatted_results = []
            if results and "ids" in results and results["ids"]:
                for i in range(len(results["ids"][0])):
                    formatted_results.append({
                        "entry_id": results["ids"][0][i],
                        "text_snippet": results["documents"][0][i],
                        "distance": results["distances"][0][i] if "distances" in results and results["distances"] else 0.0,
                        "metadata": results["metadatas"][0][i] if "metadatas" in results and results["metadatas"] else {}
                    })
            return formatted_results
        except Exception as e:
            print(f"Search error: {e}")
            return []
