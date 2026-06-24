import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function main() {
  console.log('Starting retroactive AI analysis...');
  
  // 1. Fetch all journal entries
  const { data: entries, error: fetchError } = await supabase
    .from('journal_entries')
    .select('*');
    
  if (fetchError || !entries) {
    console.error('Failed to fetch entries:', fetchError);
    return;
  }
  
  console.log(`Found ${entries.length} total entries.`);
  
  for (const entry of entries) {
    // Check if already analyzed
    const { data: insights } = await supabase
      .from('insights')
      .select('id')
      .eq('entry_id', entry.id);
      
    if (insights && insights.length > 0) {
      console.log(`Skipping entry ${entry.id} (already analyzed)`);
      continue;
    }
    
    console.log(`Analyzing entry ${entry.id}...`);
    try {
      const response = await fetch('http://localhost:8000/api/v1/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entry_id: entry.id,
          user_id: entry.user_id,
          text: entry.raw_text || entry.content
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to analyze: ${response.statusText}`);
      }
      
      const result = await response.json();
      
      // Save insight
      await supabase.from('insights').insert({
        user_id: entry.user_id,
        entry_id: entry.id,
        type: 'daily',
        summary: result.summary,
        emotional_analysis: result.emotions.join(', '),
        psychology_insight: result.psychology_insight,
        patterns: result.detected_patterns
      });
      
      // Save patterns
      if (result.detected_patterns) {
        for (const pattern of result.detected_patterns) {
          const { data: existingPattern } = await supabase
            .from('emotional_patterns')
            .select('*')
            .eq('user_id', entry.user_id)
            .ilike('pattern_name', pattern.name)
            .maybeSingle();
            
          if (existingPattern) {
            await supabase.from('emotional_patterns').update({
              frequency: existingPattern.frequency + 1,
              last_detected: new Date().toISOString()
            }).eq('id', existingPattern.id);
          } else {
            await supabase.from('emotional_patterns').insert({
              user_id: entry.user_id,
              pattern_name: pattern.name,
              description: pattern.description || 'Detected by AI',
              frequency: 1
            });
          }
        }
      }
      
      console.log(`Successfully analyzed entry ${entry.id}`);
    } catch (e) {
      console.error(`Error analyzing entry ${entry.id}:`, e);
    }
  }
}

main().catch(console.error);
