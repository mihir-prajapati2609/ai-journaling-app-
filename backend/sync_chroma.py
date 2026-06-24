import asyncio
from app.services.chroma_service import ChromaService
from supabase import create_client
import os
from dotenv import load_dotenv

load_dotenv()

async def sync():
    supabase_url = os.environ.get("SUPABASE_URL")
    supabase_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY")
    supabase = create_client(supabase_url, supabase_key)
    
    # fetch all journal entries
    response = supabase.table("journal_entries").select("*").execute()
    entries = response.data
    
    chroma = ChromaService()
    
    for entry in entries:
        print(f"Ingesting {entry['id']}...")
        await chroma.ingest_entry(
            entry_id=entry['id'],
            user_id=entry['user_id'],
            text=entry['raw_text'],
            metadata={"emotions": entry.get('mood', '')}
        )
    print("Sync complete!")

if __name__ == "__main__":
    asyncio.run(sync())
