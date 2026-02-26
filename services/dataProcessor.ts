import * as d3 from 'd3';
import { CalendarEvent, TAG_MAPPING } from '../types';

// Helper to normalize dates to YYYY-MM-DD
const normalizeDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// ---------------------------------------------------------
// Logic ported from Python Script
// ---------------------------------------------------------

const extractGameCode = (text: string): string | null => {
  if (!text) return null;
  const match = text.match(/\[([A-Z0-9]+)\]/);
  return match ? match[1] : null;
};

const normalizeTag = (tagRaw: string): string | null => {
  if (!tagRaw) return null;
  const tagUpper = tagRaw.trim().toUpperCase();

  if (['SPB', 'SPB DEAL', 'SUPER BONUS DEAL', 'SUPER BONUS'].includes(tagUpper)) {
    return 'Super Bonus';
  }
  if (['INS', 'INS DEAL', 'INSTANT BONUS DEAL', 'INSTANT BONUS'].includes(tagUpper)) {
    return 'Instant Bonus';
  }
  if (['BUY A BONUS', 'BAB'].includes(tagUpper)) {
    return 'Buy A Bonus';
  }
  
  // Basic mapping fallback
  if (TAG_MAPPING[tagUpper]) return TAG_MAPPING[tagUpper];

  // Capitalize first letter for display consistency if it matches known ones
  const lower = tagRaw.trim().toLowerCase();
  if (lower.includes('spin')) return 'Spin deal';
  if (lower.includes('scratcher')) return 'Scratcher deal';
  if (lower.includes('buy a bonus')) return 'Buy A Bonus';

  return tagRaw.trim();
};

const getTagFromText = (text: string): string | null => {
  if (!text) return null;
  
  const targetKeywords = [
    'Spin Deal', 'Scratcher Deal', 
    'SPB Deal', 'SPB', 'Super Bonus Deal',
    'INS Deal', 'INS', 'Instant Bonus Deal',
    'Super Bonus', 'Instant Bonus',
    'Buy A Bonus'
  ];

  let foundKeyword: string | null = null;
  const textLower = text.toLowerCase();

  for (const keyword of targetKeywords) {
    if (textLower.includes(keyword.toLowerCase())) {
      // Pick the longest match (e.g. "Super Bonus Deal" over "Super Bonus")
      if (foundKeyword === null || keyword.length > foundKeyword.length) {
        foundKeyword = keyword;
      }
    }
  }

  if (foundKeyword) {
    return normalizeTag(foundKeyword);
  }
  return null;
};

// ---------------------------------------------------------
// CSV Parsing Functions
// ---------------------------------------------------------

export const parseAsanaCsv = (csvText: string): CalendarEvent[] => {
  const parsed = d3.csvParse(csvText);
  const events: CalendarEvent[] = [];

  parsed.forEach((row, index) => {
    const name = row['Name'] || '';
    const tagsRaw = row['Tags'] || '';
    
    // Strict Rule 1: Game Code must exist
    const gameCode = extractGameCode(name);
    if (!gameCode) return;

    // Strict Rule 2: Tags must NOT be empty, and must NOT contain 'Release' or 'Early Access'
    if (!tagsRaw || tagsRaw.trim() === '') return;
    if (tagsRaw.includes('Release') || tagsRaw.includes('Early Access') || tagsRaw.includes('WebShop')) return;

    // Date Selection Logic
    const rawStartDate = row['Start Date'] || '';
    const rawDueDate = row['Due Date'] || '';
    const targetDateStr = rawStartDate ? rawStartDate : rawDueDate;
    
    if (!targetDateStr) return;

    // Tag Parsing
    const tagsArray = tagsRaw.split(',').map(t => t.trim());
    
    // ---------------------------------------------------------
    // NEW LOGIC: Check for 'BAB/INS/SPB Open' tag
    // ---------------------------------------------------------
    const hasOpenTag = tagsArray.some(t => t === 'BAB/INS/SPB Open');
    
    if (hasOpenTag) {
        let openType = '';
        const nameUpper = name.toUpperCase();
        
        if (nameUpper.includes('INS')) openType = 'Instant Bonus';
        else if (nameUpper.includes('SPB')) openType = 'Super Bonus';
        else if (nameUpper.includes('BAB')) openType = 'Buy A Bonus';

        if (openType) {
            const startDate = new Date(targetDateStr);
            if (!isNaN(startDate.getTime())) {
                // Generate 7 events (StartDate to StartDate + 6 days)
                for (let i = 0; i < 7; i++) {
                    const currentLoopDate = new Date(startDate);
                    currentLoopDate.setDate(startDate.getDate() + i);
                    
                    events.push({
                        id: `asana-${index}-open-${i}-${Date.now()}`,
                        originalName: name,
                        gameCode,
                        tag: `${openType} Open`, // e.g. "Instant Bonus Open"
                        date: normalizeDate(currentLoopDate.toISOString()),
                        isError: false
                    });
                }
            }
        }
        // If it has the Open tag, we process it as above and skip standard processing
        return;
    }

    // ---------------------------------------------------------
    // Standard Tag Parsing (if not Open tag)
    // ---------------------------------------------------------
    
    const tagsUpperArray = tagsArray.map(t => t.toUpperCase());
    let derivedTag: string | null = null;

    // Check specific tags first
    const hasSuperBonus = tagsUpperArray.some(t => 
        t === 'SUPER BONUS' || t === 'SPB' || t.includes('SUPER BONUS')
    );
    const hasInstantBonus = tagsUpperArray.some(t =>
        t == 'INSTANT BONUS' || t === 'INS' || t.includes('INSTANT BONUS')
    );
    const hasBuyABonus = tagsUpperArray.some(t => 
        t === 'BUY A BONUS' || t === 'BAB'
    );
    const hasIAM = tagsUpperArray.some(t => t === 'IAM');

    if (hasBuyABonus) {
        derivedTag = 'Buy A Bonus';
    } else if (hasSuperBonus) {
        derivedTag = 'Super Bonus';
    } else if (hasInstantBonus) {
        derivedTag = 'Instant Bonus'
    } else if (hasIAM) {
        derivedTag = 'Spin deal';
    } else {
        // Fallback to text search in tags or name
        derivedTag = getTagFromText(tagsRaw);
        if (!derivedTag) {
            derivedTag = getTagFromText(name);
        }
    }

    events.push({
      id: `asana-${index}-${Date.now()}`,
      originalName: name,
      gameCode,
      tag: derivedTag, // Can be null if not found
      date: normalizeDate(targetDateStr),
      isError: false 
    });
  });

  return events;
};