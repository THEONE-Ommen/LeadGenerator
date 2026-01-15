
import { GoogleGenAI } from "@google/genai";
import { LeadData } from "../types";

/**
 * Maakt tekst leesbaar door underscores te verwijderen en spaties te trimmen
 */
const cleanValue = (val: string | null): string | null => {
  if (!val) return null;
  // Vervang underscores door spaties en haal overtollige witruimte weg
  return val.replace(/_/g, ' ').trim();
};

/**
 * Bepaalt de dichtstbijzijnde vestiging op basis van de woonplaats
 */
const getClosestLocation = (town: string): 'Ommen' | 'Zwolle' => {
  const normalized = town.toLowerCase();
  
  const zwolleRegion = [
    'zwolle', 'hattem', 'kampen', 'hasselt', 'wezep', 'heerde', 'wijhe', 'meppel', 
    'staphorst', 'genemuiden', 'zwartsluis', 'nieuwleusen', 'rouveen', 'wapenveld', 
    'oldebroek', 'elburg', 'ijsselmuiden', 'heino', 'belt-schutsloot', 'mastenbroek'
  ];

  const ommenRegion = [
    'ommen', 'dalfsen', 'lemelerveld', 'balkbrug', 'dedemsvaart', 'hardenberg', 
    'raalte', 'den ham', 'vroomshoop', 'bergentheim', 'mariënberg', 'beerzerveld', 
    'stegeren', 'witharen', 'vilsteren', 'giethmen', 'arrien', 'luttenberg', 'lemelerberg'
  ];

  if (zwolleRegion.some(t => normalized.includes(t))) return 'Zwolle';
  if (ommenRegion.some(t => normalized.includes(t))) return 'Ommen';

  return normalized.includes('zwolle') ? 'Zwolle' : 'Ommen';
};

export const localProcessLead = (rawData: string): Omit<LeadData, 'id' | 'timestamp' | 'rawData' | 'status' | 'source'> => {
  const lines = rawData.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  
  const findValueByLabel = (labels: string[]) => {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const colonIndex = line.indexOf(':');
      
      if (colonIndex !== -1) {
        const labelPart = line.substring(0, colonIndex).trim().toLowerCase();
        for (const label of labels) {
          const lowerLabel = label.toLowerCase();
          if (labelPart.includes(lowerLabel) || lowerLabel.includes(labelPart)) {
            const value = line.substring(colonIndex + 1).trim();
            if (value) return cleanValue(value);
          }
        }
      }
    }
    return null;
  };

  const findFirstCustomQuestion = () => {
    const skipKeywords = ['name', 'naam', 'email', 'phone', 'telefoon', 'city', 'woonplaats', 'town', 'id', 'campaign', 'form name', 'work', 'beroep', 'job', 'werk'];
    for (const line of lines) {
      const colonIndex = line.indexOf(':');
      if (colonIndex !== -1) {
        const label = line.substring(0, colonIndex).trim().toLowerCase();
        const value = line.substring(colonIndex + 1).trim();
        if (value && !skipKeywords.some(k => label.includes(k))) {
          return cleanValue(value);
        }
      }
    }
    return null;
  };

  const fullName = findValueByLabel(['full name', 'volledige naam', 'naam', 'name']) || "Onbekende Lead";
  const firstName = fullName.split(' ')[0].split(':')[0].trim();
  
  const phone = findValueByLabel(['phone number', 'telefoonnummer', 'telefoon', 'phone']) || rawData.match(/(?:\+?31|0)6\s?[\d\s-]{8,10}/)?.[0] || "Geen nummer";
  const email = findValueByLabel(['email', 'emailadres', 'mail']) || "n.v.t.";
  const location = findValueByLabel(['city', 'woonplaats', 'plaats', 'town']) || "Ommen";
  const age = findValueByLabel(['leeftijd', 'age']) || "";
  const work = findValueByLabel(['work', 'beroep', 'job', 'werk']) || "";
  const firstAnswer = findFirstCustomQuestion();
  
  const suggestedLocation = getClosestLocation(location);
  const isPijn = rawData.toLowerCase().includes('pijn') || rawData.toLowerCase().includes('last') || rawData.toLowerCase().includes('pain');
  
  const ourAreaCode = suggestedLocation === 'Zwolle' ? '038' : '0529';
  const ourFullNum = suggestedLocation === 'Zwolle' ? '038 202 25 82' : '0529 700 211';

  let miniSummary = firstAnswer 
    ? (firstAnswer.length > 90 ? firstAnswer.substring(0, 87) + "..." : firstAnswer)
    : (isPijn ? "Heeft fysieke klachten." : "Focus op fitheid.");

  // Bereken een dynamische lead score
  let leadScore = 45; // Basis score
  if (phone !== 'Geen nummer') leadScore += 25;
  if (email !== 'n.v.t.') leadScore += 10;
  if (firstAnswer) leadScore += 15;
  if (age) leadScore += 5;
  leadScore = Math.min(leadScore, 98); // Max 98% voor AI-realisme

  const conversionProbability = leadScore > 80 ? 'Zeer Hoog' : leadScore > 60 ? 'Hoog' : 'Gemiddeld';

  return {
    campaignType: isPijn ? 'no-more-pain' : 'get-leaner',
    summary: {
      name: fullName,
      phone,
      email,
      location,
      age,
      work,
      complaints: isPijn ? (firstAnswer || "Klachten.") : "Geen.",
      goal: isPijn ? "Pijnvrij bewegen." : (firstAnswer || "Fitter worden."),
      urgency: "Hoog",
      suggestedLocation,
      miniSummary,
      aiInsights: `Conversiekans is ${conversionProbability.toLowerCase()}. Directe opvolging gewenst.`,
      leadScore,
      conversionProbability
    },
    callScriptStructured: {
      opening: `Hoi ${firstName}, met THE ONE! Ik zag je aanvraag voor het ${isPijn ? 'Pijnvrij' : 'Get Leaner'} traject. Schikt het om even af te stemmen?`,
      exploration: `Wat is voor jou de belangrijkste reden dat je ${isPijn ? 'van je klachten af wilt' : 'met je fitheid aan de slag gaat'}?`,
      empathy: `Duidelijk. We helpen veel mensen in de regio ${location} met dit doel.`,
      cta: `Laten we een gratis ${isPijn ? 'Pijncheck' : 'Intake'} doen bij ons in ${suggestedLocation}. Wanneer schikt het?`
    },
    whatsAppMessage: `Hoi ${firstName}, ik probeerde je net te bellen n.a.v. je aanvraag bij THE ONE. Wanneer komt het uit om even kort te bellen over je doelen? Groet!`,
    noAnswerWhatsApp: `Hoi ${firstName}, ik probeerde je net te bellen vanaf ons ${ourAreaCode}-nummer (${ourFullNum}) voor je aanvraag bij THE ONE. Ik kreeg je net niet te pakken, dus ik probeer het later nog een keer! Mocht je zelf een moment weten dat schikt, laat het me horen. Groet!`,
    unreachableEmail: `Beste ${firstName}, ik probeerde je te bereiken voor de aanvraag bij THE ONE...`,
    doubtMessage: `Hoi ${firstName}, ik begrijp dat je twijfelt...`,
    farAwayMessage: "",
    followUpMessages: { day3: "", day7: "" }
  };
};

export const processLead = async (rawData: string): Promise<Omit<LeadData, 'id' | 'timestamp' | 'rawData' | 'status' | 'source'>> => {
  return localProcessLead(rawData);
};
