import Link from "next/link";
import {
  ArrowUpRight, BadgeIndianRupee, Compass, Handshake, Landmark,
  MapPinned, Plus, ShieldCheck,
} from "lucide-react";

const services = [
  { icon: ShieldCheck, title: "Property verification", text: "Ask for a project’s RERA registration number, approved plans and supporting documents before you book.", action: "Request project details", href: "#enquiry" },
  { icon: Compass, title: "Local market expertise", text: "Compare neighbourhoods by commute, nearby schools and access to everyday essentials.", action: "Explore locations", href: "#locations" },
  { icon: BadgeIndianRupee, title: "Transparent pricing", text: "Request an itemised estimate covering the base price, parking, maintenance deposits and other charges.", action: "Ask for a cost breakdown", href: "#enquiry" },
  { icon: Handshake, title: "Developer coordination", text: "Check available units, floor plans and expected handover dates with the project team.", action: "Browse featured projects", href: "#featured" },
  { icon: Landmark, title: "Home loan assistance", text: "Compare monthly payments across loan amounts, interest rates and repayment periods.", action: "Calculate your EMI", href: "#home-loan" },
  { icon: MapPinned, title: "Site visits & NRI support", text: "Arrange a site visit or request a remote consultation if you’re buying from abroad.", action: "Plan a consultation", href: "#enquiry" },
];

function VillaSketch() {
  return (
    <svg className="villa-sketch" viewBox="0 0 520 170" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round">
      <circle cx="342" cy="87" r="70" strokeOpacity=".46"/>
      <circle cx="342" cy="87" r="62" strokeOpacity=".2"/>
      <path fill="#063b32" d="M69 150V85l92-16V43l162-27 113 42v8l-16 1v35l44 12v36Z"/>
      <path d="M26 150h470M67 157h374m-340 6h230M145 46l178-32 120 44v9L323 26 145 57zM323 14v12M161 55v20M179 72V52m12 18V50m12 18V48m12 18V46m12 18V44m12 18V42m12 18V40m12 18V38m12 18V36m12 18V34M311 28v28m19-27v31m19-25v31m19-24v30m19-24v30m19-24v30m14-24v30"/>
      <path fill="#063b32" d="M49 89l254-36 139 43v9L303 66 49 100Z"/>
      <path d="M303 53v13M70 98v52m10 0V97m76-11v64m11 0V85m12-2v67m118-83v83m12-82v82m13-78v78m98-51v51M78 112l219-27m12 2 111 25M49 150h422M97 110v40m18-42v42m18-44v44m64-51v51m22-54v54m22-56v56m22-59v59m22-62v62m57-55v55m20-50v50m20-45v45m20-40v40"/>
      {[42,459,480].map((x,i) => (
        <g key={x} transform={`translate(${x} 150) scale(${i===1?1:.72})`}>
          <path fill="#063b32" d="M0-11C-26-11-8-95 0-95S26-11 0-11Z"/>
          <path d="M0 0v-67m0 34-8-11m8-5 6-8"/>
        </g>
      ))}
    </svg>
  );
}

export function Advisory() {
  return (
    <section id="services" className="shell section" aria-labelledby="advisory-title">
      <div className="advice-panel">
        <div className="advice-intro">
          <p>Property advisory</p>
          <h2 id="advisory-title">Why Choose <em>PropFinder?</em></h2>
          <p>From your first shortlist to a site visit, get advice tailored to your budget and the way you want to live.</p>
          <Link href="#enquiry">Talk to an advisor <ArrowUpRight size={18}/></Link>
          <VillaSketch />
        </div>
        <div className="advice-list">
          {services.map(({icon: Icon, title, text, action, href}, index) => (
            <details key={title} name="advisory-service" open={index === 0}>
              <summary>
                <span><Icon size={22} strokeWidth={1.7}/></span>
                {title}
                <Plus size={19} aria-hidden="true" />
              </summary>
              <div>
                <p>{text}</p>
                <Link href={href}>{action} <ArrowUpRight size={16}/></Link>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}