import asyncio
import os
from supabase import create_client
from app.services.ai_service import AIService
from app.services.chroma_service import ChromaService
from dotenv import load_dotenv

load_dotenv()

supabase_url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
supabase_key = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

supabase = create_client(supabase_url, supabase_key)

async def main():
    print("Starting retroactive AI analysis...")
    ai_service = AIService()
    chroma_service = ChromaService()
    
    # Get all entries
    res = supabase.table("journal_entries").select("*").execute()
    entries = res.data
    print(f"Found {len(entries)} total entries.")
    
    for entry in entries:
        # Check if already has an insight
        insight_res = supabase.table("insights").select("*").eq("entry_id", entry["id"]).execute()
        if len(insight_res.data) > 0:
            print(f"Skipping entry {entry['id']} (already analyzed)")
            continue
            
        print(f"Analyzing entry {entry['id']}...")
        try:
            result = await ai_service.analyze_journal_entry(entry.get("raw_text") or entry.get("content", ""))
            
            # Save insight
            supabase.table("insights").insert({
                "user_id": entry["user_id"],
                "entry_id": entry["id"],
                "type": "daily",
                "summary": result.get("summary", ""),
                "emotional_analysis": ", ".join(result.get("emotions", [])),
                "psychology_insight": result.get("psychology_insight", ""),
                "patterns": result.get("detected_patterns", [])
            }).execute()
            
            # Save patterns
            patterns = result.get("detected_patterns", [])
            for pattern in patterns:
                existing = supabase.table("emotional_patterns").select("*").eq("user_id", entry["user_id"]).ilike("pattern_name", pattern["name"]).execute()
                
                if len(existing.data) > 0:
                    ep = existing.data[0]
                    supabase.table("emotional_patterns").update({
                        "frequency": ep["frequency"] + 1
                    }).eq("id", ep["id"]).execute()
                else:
                    supabase.table("emotional_patterns").insert({
                        "user_id": entry["user_id"],
                        "pattern_name": pattern["name"],
                        "description": pattern.get("description", "Detected by AI"),
                        "frequency": 1
                    }).execute()
                    
            print(f"Successfully analyzed entry {entry['id']}")
            
            # Chroma ingestion
            await chroma_service.ingest_entry(
                entry_id=entry["id"],
                user_id=entry["user_id"],
                text=entry.get("raw_text") or entry.get("content", ""),
                metadata={"emotions": ",".join(result.get("emotions", []))}
            )
            
        except Exception as e:
            print(f"Failed to analyze entry {entry['id']}: {e}")

if __name__ == "__main__":
    asyncio.run(main())
