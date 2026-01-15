
import { LeadData } from "../types";

const EXTERNAL_TOKEN = "EAAPtqF8BuQ0BQXjVOuOUjZAqb8oEtDEYiuo4Uqs2su6ZBkcFVU9Fi4FtNtIyDrurGRG9rDmGXgY349HS3pr0DxZCpt29Blrp9wYOZBOIfZCjpsL337sSG0HALCORi3UAEZBN6peZA5ujwBoIlZB2D5m62gZAuvmvIpJlFukSyY7ONoTm4DrFDotHl0lq2RWuXZATtJ7QZDZD";
const EXTERNAL_URL = `https://graph.facebook.com/v24.0/897031402989902/events?access_token=${EXTERNAL_TOKEN}`;

/**
 * SHA-256 Hashing voor privacy (vereist door Meta CAPI)
 */
async function hashData(data: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(data.trim().toLowerCase());
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export const syncToExternalCRM = async (lead: LeadData): Promise<boolean> => {
  try {
    // Bepaal het event type op basis van status
    let eventName = "Lead";
    if (lead.status === 'gepland') eventName = "Schedule";
    if (lead.status === 'klant') eventName = "Purchase";

    // Voorbereiden van user_data (hashes)
    const em = lead.summary.email && lead.summary.email !== 'n.v.t.' ? [await hashData(lead.summary.email)] : [];
    const ph = lead.summary.phone && lead.summary.phone !== 'Geen nummer' ? [await hashData(lead.summary.phone.replace(/\D/g, ''))] : [];

    const payload = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          action_source: "system_generated",
          user_data: {
            em: em,
            ph: ph,
            ct: [await hashData(lead.summary.location)],
            fn: [await hashData(lead.summary.name.split(' ')[0])],
            ln: [await hashData(lead.summary.name.split(' ').slice(1).join(' ') || 'none')]
          },
          custom_data: {
            lead_id: lead.id,
            campaign: lead.campaignType,
            location: lead.summary.suggestedLocation,
            source: "THE_ONE_Lead_Gen_App"
          }
        }
      ]
    };

    const response = await fetch(EXTERNAL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const result = await response.json();
    if (result.error) {
      console.warn("External CRM Sync Error:", result.error);
      return false;
    }

    console.log(`External CRM Sync Success: ${eventName} voor ${lead.summary.name}`);
    return true;
  } catch (error) {
    console.error("External CRM Sync failed (Network Error):", error);
    return false;
  }
};
