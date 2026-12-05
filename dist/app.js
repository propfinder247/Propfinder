const projects = [
  {name:"Godrej Woods",slug:"godrej-woods",area:"Thanisandra",type:"Apartment",beds:[2,3],price:1.67,builder:"Godrej Properties",image:"godrej.jpg",summary:"Forest-themed apartments near Kogilu with landscaped grounds, a clubhouse and a swimming pool."},
  {name:"Concorde Eleve",slug:"concorde-eleve",area:"Whitefield",type:"Apartment",beds:[3,4],price:2.15,builder:"Concorde Group",image:"concorde.webp",summary:"High-rise residences on Old Madras Road near KR Puram, with a clubhouse, swimming pool and sports facilities."},
  {name:"Purva Sparkling Springs",slug:"purva-sparkling-springs",area:"Bannerghatta Road",type:"Villa",beds:[3,4],price:4.85,builder:"Puravankara",image:"purva.png",summary:"Villas near NICE Junction with open community spaces, a fitness studio and an infinity pool."},
  {name:"Sobha Hoskote",slug:"sobha-hoskote",area:"Hoskote",type:"Apartment",beds:[1,2,3,4],price:.92,builder:"Sobha"},
  {name:"Abhee Celestial City",slug:"abhee-celestial-city",area:"Sarjapur Road",type:"Apartment",beds:[2,3],price:2.25,builder:"Abhee Properties"},
  {name:"Provident Deansgate",slug:"provident-deansgate",area:"IVC Road",type:"Villa",beds:[3],price:2.2,builder:"Provident Housing"},
  {name:"Assetz Mizumi Reserve",slug:"assetz-mizumi-reserve",area:"Kudlu",type:"Apartment",beds:[3,4],price:null,builder:"Assetz Properties"},
  {name:"Purva Bliss",slug:"purva-bliss",area:"Electronic City",type:"Apartment",beds:[3,4],price:2.3,builder:"Puravankara"},
  {name:"Assetz Ren & Rei",slug:"assetz-ren-rei",area:"Begur",type:"Apartment",beds:[3],price:1.89,builder:"Assetz Properties"}
];
const search = document.querySelector("#search");
const list = document.querySelector("#list");
const results = document.querySelector("#properties");
const count = document.querySelector("#count");
const reset = document.querySelector("#reset");
const detail = document.querySelector("#details");
const lead = document.querySelector("#enquiry");
let selectedBuilder = "";

const site = "https://propfinder.org.in";
const propertyUrl = project => site + "/property/" + project.slug + "/";
const priceLabel = price => price === null ? "Price on request" : price < 1 ? "From ₹" + Math.round(price * 100) + " lakh" : "From ₹" + price.toFixed(2) + " crore";
const specification = project => project.beds.join(", ") + " BHK · " + project.type + " · For sale";

function render() {
  const {location,type,budget,beds} = Object.fromEntries(new FormData(search));
  const matches = projects.filter(project =>
    (!location || project.area === location) &&
    (!type || project.type === type) &&
    (!budget || (project.price !== null && project.price <= Number(budget))) &&
    (!beds || project.beds.includes(Number(beds))) &&
    (!selectedBuilder || project.builder === selectedBuilder)
  );
  const filtered = Boolean(location || type || budget || beds || selectedBuilder);
  reset.hidden = !filtered;
  count.textContent = matches.length
    ? matches.length + (matches.length === 1 ? " property" : " properties") + (selectedBuilder ? " · " + selectedBuilder : "")
    : "No properties match. Clear the filters to try again.";
  list.innerHTML = matches.map(project => `
    <article class="card">
      ${project.image ? '<img class="cover" src="' + project.image + '" alt="' + project.name + '" loading="lazy">' : ''}
      <div class="card-body"><p class="meta">${project.area}, Bangalore</p>
      <h3>${project.name}</h3><p class="meta">${specification(project)}</p>
      <strong>${priceLabel(project.price)}</strong><br>
      <button class="button" type="button" data-project="${project.slug}">View project</button></div>
    </article>`).join("");
  document.querySelectorAll("[data-builder]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.builder === selectedBuilder));
  });
}

function showSearch() {
  render();
  results.scrollIntoView();
}

function startEnquiry(interest, message = "") {
  lead.elements.interest.value = interest;
  if (message) lead.elements.message.value = message;
  document.querySelector("#contact").scrollIntoView();
  lead.elements.name.focus({preventScroll:true});
}

const areas = [...new Set(projects.map(project => project.area))].sort();
areas.forEach(area => search.elements.location.add(new Option(area, area)));
document.querySelector("#areas").innerHTML = areas.map(area => {
  const total = projects.filter(project => project.area === area).length;
  return `<button type="button" data-area="${area}"><strong>${area}</strong><br><span class="meta">${total} featured ${total === 1 ? "project" : "projects"}</span></button>`;
}).join("");
document.querySelector("#builders").innerHTML = [...new Set(projects.map(project => project.builder))].sort().map(builder =>
  `<button type="button" data-builder="${builder}" aria-pressed="false">${builder}</button>`
).join("");

search.addEventListener("submit", event => {
  event.preventDefault();
  selectedBuilder = "";
  showSearch();
});
reset.addEventListener("click", () => {
  search.reset();
  selectedBuilder = "";
  search.elements.location.focus({preventScroll:true});
  render();
});
document.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const {area,builder,project,interest} = button.dataset;
  if (area || builder) {
    search.reset();
    selectedBuilder = builder || "";
    if (area) search.elements.location.value = area;
    showSearch();
  }
  if (project) {
    const listing = projects.find(item => item.slug === project);
    document.querySelector("#detail-content").innerHTML = `
      <h2 id="detail-title">${listing.name}</h2>
      <p>${listing.builder} · ${listing.area}, Bangalore</p>
      <p>${specification(listing)}<br><strong>${priceLabel(listing.price)}</strong></p>
      ${listing.summary ? '<p>' + listing.summary + '</p>' : ''}
      <div class="dialog-actions"><button class="button" type="button" id="project-enquiry">Enquire about this project</button>
      <a href="${propertyUrl(listing)}">See full listing and tour options</a></div>`;
    document.querySelector("#project-enquiry").addEventListener("click", () => {
      detail.close();
      startEnquiry("Project enquiry", "I would like more information about " + listing.name + ".");
    });
    detail.showModal();
  }
  if (interest) startEnquiry(interest);
});

lead.addEventListener("submit", event => {
  event.preventDefault();
  const {name,email,phone,interest,message} = Object.fromEntries(new FormData(lead));
  const body = [message, "", "Name: " + name, "Email: " + email, phone && "Phone: " + phone].filter((line,index) => line || index === 1).join("\n");
  window.location.href = "mailto:info@propfinder.org.in?subject=" + encodeURIComponent(interest) + "&body=" + encodeURIComponent(body);
});

const menu = document.querySelector("#menu");
const nav = document.querySelector("#nav");
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
  }
});
render();

