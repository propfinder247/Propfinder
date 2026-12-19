"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Globe2, House, IndianRupee, Plus } from "lucide-react";

const groups = [
  {
    name: "Finding a home", icon: House,
    items: [
      ["How do I narrow down my property search?", "Start with your preferred area and budget. Choose a property type and bedroom count, then compare the homes that fit. If results are limited, try removing one filter at a time."],
      ["How can I save homes to compare later?", "Tap the heart on a property card to mark it as a favourite. Use the same browser when you return. Tap the heart again to remove it."],
      ["How do I compare two similar floor plans?", "Check the room dimensions against your furniture. Look at where doors open, how much space goes into corridors and whether the kitchen has enough storage."],
      ["How can I tell if a neighbourhood fits my routine?", "Try your usual commute during rush hour. Walk from the entrance to the closest shops or transit stop, then return in the evening to check traffic and noise."],
      ["Are the pictures of the actual home?", "An image labelled “Artist’s impression” shows the proposed design. Ask for recent photos of the exact building, floor and view before choosing a unit."],
    ],
  },
  {
    name: "Pricing & loans", icon: IndianRupee,
    items: [
      ["What does “Price on request” mean?", "A current price is missing from the listing. Select Enquire Now on the project and ask for a written quote for the unit and floor you’re considering."],
      ["What should I ask for beyond the base price?", "Ask the developer to list parking, floor premiums, maintenance deposits, taxes and registration charges separately. Check which items the quoted total already includes."],
      ["How do I compare home loan payments?", <>Use the <Link href="#home-loan">home loan calculator</Link> to estimate your monthly instalment. Keep the amount fixed and change the rate or term to compare scenarios. Confirm the actual terms with your lender.</>],
      ["How do I check whether an offer applies to my unit?", "Ask for the offer in writing, including eligible units, the booking deadline and any payment conditions. Compare the final quote with and without the offer."],
    ],
  },
  {
    name: "Site visits", icon: CalendarDays,
    items: [
      ["How do I book a site visit?", <>Open a project under <Link href="#featured">Featured Properties</Link>, choose Schedule Site Visit and submit your contact details. Confirm the date and meeting point with an advisor before travelling.</>],
      ["Can I see several properties in one trip?", "Share your shortlist and available hours with an advisor. Ask which projects have confirmed viewing slots and allow time to travel between them."],
      ["What should I check inside a sample flat?", "Ask which fittings come with the unit. Check window placement, ventilation, storage and space for appliances. Compare the sample flat with the plan for your chosen unit."],
      ["What if my preferred tower is still under construction?", "Ask which areas are open to visitors and whether recent progress photos are available. Request the plan for your exact floor so you can check the orientation and nearby buildings."],
    ],
  },
  {
    name: "NRI & remote buying", icon: Globe2,
    items: [
      ["Can I consult an advisor from overseas?", <>Yes. Send an <Link href="#enquiry">enquiry</Link> with your international dialling code, preferred location and budget. When the team contacts you, share your time zone and preferred call window.</>],
      ["Can I request a live video walkthrough?", "Ask whether a live tour is available for your chosen unit. Request a continuous walk from the entrance through each room, including the view from the windows."],
      ["Can a family member visit on my behalf?", "Ask the advisor to confirm the project’s visitor requirements before your family member travels. Share your shortlist and a checklist of details you’d like them to photograph."],
      ["Which details should I request before travelling to India?", "Ask for current unit availability, floor plans, a dated cost breakdown and confirmed viewing slots. Check whether the exact home or only a sample unit will be available to visit."],
    ],
  },
] as const;

export function BuyerFaq() {
  const [active, setActive] = useState(0);
  const group = groups[active];
  return (
    <section className="shell section buyer-faq" id="faq" aria-labelledby="faq-title">
      <header>
        <div>
          <p className="faq-label">Buyer’s guide</p>
          <h2 id="faq-title">Frequently Asked Questions</h2>
        </div>
        <Link href="#enquiry">Ask an advisor <ArrowUpRight size={18}/></Link>
      </header>
      <div className="faq-layout">
        <div className="faq-topics" role="group" aria-label="Question topics">
          {groups.map(({name,icon: Icon},index) => (
            <button key={name} type="button" aria-pressed={index === active}
              aria-controls="faq-answers" onClick={() => setActive(index)}>
              <Icon size={21} strokeWidth={1.7}/>{name}
            </button>
          ))}
        </div>
        <div id="faq-answers" key={group.name} role="region" aria-label={group.name}>
          {group.items.map(([question,answer], index) => (
            <details name="buyer-question" key={question} open={index === 0}>
              <summary>{question}<Plus size={18} aria-hidden /></summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}