import { TLDs, PREFIXES, SUFFIXES, TAKEN_DOMAINS, MOCK_WHOIS_DELAY_MS } from '../constants';
import { DomainResult } from '../types';
import { generateSmartSuggestions } from './geminiService';

/**
 * Simulates the check_domain_availability Python function.
 * In a real app, this would call the backend API.
 */
export const checkDomainAvailability = async (domain: string): Promise<boolean> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, MOCK_WHOIS_DELAY_MS));

  const normalized = domain.toLowerCase();
  
  // Check against mock taken list
  if (TAKEN_DOMAINS.has(normalized)) {
    return false;
  }

  // Randomly decide availability for demo purposes if not in explicit taken list
  // In production this connects to WhoisFreaks
  return Math.random() > 0.3; 
};

/**
 * Ports the generate_alternatives Python function.
 */
export const generateAlternatives = async (domainName: string): Promise<DomainResult[]> => {
  const base = domainName.split(".")[0];
  const suggestions = TLDs.map(tld => `${base}.${tld}`);
  
  const results: DomainResult[] = [];

  // Check them in parallel
  const checks = suggestions
    .filter(d => d !== domainName)
    .map(async (d) => {
      const available = await checkDomainAvailability(d);
      if (available) {
        results.push({ domain: d, available: true });
      }
    });

  await Promise.all(checks);
  return results;
};

/**
 * Ports the generate_brand_suggestions Python function and enhances it with Gemini.
 */
export const generateBrandSuggestions = async (keyword: string): Promise<DomainResult[]> => {
  const cleanKeyword = keyword.toLowerCase().replace(/\s/g, "");
  const candidates = new Set<string>();

  // 1. Python Logic: Prefixes
  for (const p of PREFIXES) {
    candidates.add(`${p}${cleanKeyword}.com`);
  }

  // 2. Python Logic: Suffixes
  for (const s of SUFFIXES) {
    candidates.add(`${cleanKeyword}${s}.com`);
  }

  // 3. AI Logic: Gemini Smart Suggestions
  try {
    const aiNames = await generateSmartSuggestions(keyword);
    aiNames.forEach(name => {
      candidates.add(`${name.toLowerCase().replace(/\s/g, "")}.io`);
      candidates.add(`${name.toLowerCase().replace(/\s/g, "")}.com`);
    });
  } catch (e) {
    console.warn("AI generation failed, falling back to static generation");
  }

  // Check availability for top 20 candidates
  const results: DomainResult[] = [];
  const candidateArray = Array.from(candidates).slice(0, 20);

  const checks = candidateArray.map(async (d) => {
    const available = await checkDomainAvailability(d);
    if (available) {
      results.push({ domain: d, available: true });
    }
  });

  await Promise.all(checks);
  return results;
};

/**
 * Simulates the /notify endpoint.
 */
export const registerNotification = async (email: string, domain: string): Promise<boolean> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  console.log(`Registered notification for ${email} on ${domain}`);
  return true;
};