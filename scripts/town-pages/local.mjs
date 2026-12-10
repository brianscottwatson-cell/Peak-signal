/** Town-only blocks. Draft. Carrier lists are omitted until address lookups are done. */
export const TOWN_LOCAL = {
  evergreen: {
    nearLead: "Idaho Springs is the close neighbor, up I-70 in Clear Creek County. Silverthorne and Glenwood Springs are farther west on the same highway.",
    laneNote: "A business on Main Street and a crew that spends the day on CO-74 do not lose calls in the same way. The scoping call starts with which one you are.",
    who: [
      { h3: "Trades around Main Street and Bergen Park", p: "Plumbers, electricians, and other home-service businesses book work from downtown Evergreen and from Bergen Parkway, then drive it. The phone rings while the truck is on CO-74." },
      { h3: "Shops and studios on Main Street", p: "Downtown Evergreen is the Main Street district. Hours, services, and a phone number have to match what a weekend visitor and a weekday neighbor both expect." },
      { h3: "El Rancho and Kittredge", p: "El Rancho sits by the I-70 interchange. Kittredge is down CO-74. A business in either place is not the same lookup, or the same drive, as a Main Street suite." },
    ],
    connect: [
      "A Main Street address, a suite on Bergen Parkway, and a Kittredge address are different service addresses.",
      "CO-74 and the side roads off it are not the same as a Denver office park, even though Denver is a short drive.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Downtown Evergreen is Main Street, and Bergen Park is a separate district. Does one setup fit both?", a: "Not automatically. The scoping call asks which address customers use and where the crew actually is during the day. Main Street and Bergen Parkway are both Evergreen, and they are not the same stop." },
      { q: "El Rancho is by I-70 and Kittredge is down CO-74. Can one voice agent cover more than one of those?", a: "It can, if you want one set of approved answers. We still write the answers around the address and the hours you actually keep. We do not assume the interchange and Kittredge get the same calls." },
      { q: "Evergreen businesses see neighbors all week and mountain traffic on the weekend. What should the call sort out first?", a: "Which calls are from people who already know you, and which are from people passing through on CO-74 or I-70. The answers, the hours, and the follow-up are often different." },
    ],
  },
  "idaho-springs": {
    nearLead: "Evergreen is back toward the foothills. Silverthorne and Glenwood Springs are west on I-70.",
    laneNote: "When I-70 closes, a lodging desk and a trades truck are both stuck answering the same 'are you open' question. That is a call-handling problem, not a slogan.",
    who: [
      { h3: "Lodging and food on Miner Street", p: "Miner Street is the business district. Visitors coming off I-70 ask about hours, parking, and whether the road is open. Those calls stack up on a busy Saturday and during a closure." },
      { h3: "Trades that serve Clear Creek County", p: "Clear Creek County is a small county with a long canyon. A plumber or electrician may be on a job in the canyon when the shop phone rings on Miner Street." },
      { h3: "Shops that live off highway traffic", p: "Idaho Springs is about 30 miles from Denver on I-70. A lot of the week's business is people who were not planning to stop until the highway slowed down." },
    ],
    connect: [
      "Miner Street and the addresses up the canyon do not share one internet or phone situation.",
      "An I-70 closure changes when staff can get back to the shop. A missed call during a closure is a different problem than a missed call on a quiet Tuesday.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Idaho Springs was a mining town and now sits on I-70. What does that change about the phone?", a: "The history is the 1859 gold find and a Clear Creek County seat that still draws visitors. The practical issue is I-70. When the highway stops, the phone gets questions from people who are stuck, not only from neighbors. The scoping call asks which of those calls you want answered." },
      { q: "Our shop is on Miner Street. Does the page assume a downtown office?", a: "Miner Street is the district we name because that is where the storefronts are. If your work happens up the canyon, say so on the call. We will not pretend a canyon job site has the same connection as 1711 Miner Street." },
      { q: "Can a voice agent tell callers the highway is closed?", a: "Only if you approve that answer and how it gets updated. We do not promise live road data. We can hand the call to a person when the answer would be a guess." },
    ],
  },
  silverthorne: {
    nearLead: "Idaho Springs and Glenwood Springs are the other I-70 towns on this site. Evergreen is back toward Denver.",
    laneNote: "The Outlets, the Blue River, and a short-term rental are three different phone days. A winter Saturday is not a September Tuesday.",
    who: [
      { h3: "Outlet and retail teams", p: "The Outlets at Silverthorne, on Rainbow Drive, pull shoppers off I-70. Staffing swings with the season, and the front desk still has to answer where to park and when the store closes." },
      { h3: "Lodging and short-term rentals", p: "Summit County rentals turn over with the ski week and the summer week. The questions are check-in, directions, and what to do when a guest arrives early." },
      { h3: "Services along the Blue River and Fourth Street", p: "Fourth Street and the Blue River are the local side of town, next to Dillon, Frisco, and Keystone. A contractor here is often covering more than one of those towns in a day." },
    ],
    connect: [
      "Town Hall sits at Center Circle. The Outlets are on Rainbow Drive. Those are not the same service address.",
      "Seasonal staff and rental turnover mean the person who knew the phone login in December may be gone in April.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Silverthorne started as a Dillon Reservoir construction camp. Why does that matter to a business page?", a: "The town incorporated in 1967 around that camp, and the 2020 census counted 4,402 residents. The business mix today is the Outlets plus local services for Dillon, Frisco, and Keystone. A page that only says 'mountain town' misses both." },
      { q: "We staff up in winter and shrink in the shoulder season. Can a voice agent stay useful?", a: "Yes, if the approved answers change when the hours change. The scoping call should name who updates those answers when the seasonal crew leaves." },
      { q: "Guests and outlet shoppers call about different things. Do we need two setups?", a: "Not always. We can write two sets of approved answers if the calls should not be mixed. We will not assume a Rainbow Drive retailer and a Blue River contractor want the same script." },
    ],
  },
  "glenwood-springs": {
    nearLead: "Rifle is the next town west. Silverthorne is east on I-70. Grand Junction is farther down the Western Slope.",
    laneNote: "A hotel on Grand Avenue and a clinic that serves the Roaring Fork Valley do not miss calls for the same reason. Exit 116 is busy either way.",
    who: [
      { h3: "Hospitality on Grand Avenue", p: "Glenwood Springs is the Garfield County seat. Downtown runs along Grand Avenue, with the 7th Street area a block off it. The Hot Springs Pool, Glenwood Caverns, and Hanging Lake reservations put visitors on that street who need hours and directions." },
      { h3: "Healthcare and the commuter towns", p: "People commute the Roaring Fork Valley for work and for care. A clinic or a practice is answering calls from Carbondale, Basalt, and Rifle, not only from inside city limits." },
      { h3: "Guides and outfitters tied to the river and the caves", p: "A no-show or a weather change becomes a phone problem the same morning. The person who would answer is often already on the trip." },
    ],
    connect: [
      "The chamber is at 802 Grand Avenue and City Hall is at 101 West 8th Street. A business between those corners is still a Grand Avenue address, and the hillside neighborhoods are not.",
      "Hanging Lake reservations and Exit 116 traffic change the shape of the day. They do not change which internet product a given suite can order.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Glenwood Springs has about 9,963 residents and a famous pool. Is this page about tourism only?", a: "No. The 2020 census figure and the Hot Springs Pool explain the visitor traffic. The other half is Garfield County services, healthcare, and the Roaring Fork commute. The scoping call asks which half pays your bills." },
      { q: "Hanging Lake and the caverns bring timed visits. Can the phone keep up?", a: "A voice agent can give the hours and the directions you have approved. It should hand off anything that depends on a reservation you have not connected. We do not promise it knows today's availability." },
      { q: "We are on Grand Avenue. Our crews work up the valley. Which address matters?", a: "Both. The public address is what callers see. The job-site addresses are what we check if internet or phone service is the question. Exit 116 is not a service address." },
    ],
  },
  rifle: {
    nearLead: "Glenwood Springs is the closest town on this site. Grand Junction and Delta are farther west, toward the Utah line and the Uncompahgre.",
    laneNote: "A ranch supplier, a crew working oil and gas leases, and a shop on Railroad Avenue do not share a Tuesday. The airport industrial area is a fourth kind of day.",
    who: [
      { h3: "Ranch and farm suppliers", p: "Rifle is a Colorado River town with a ranching history and 10,437 residents in the 2020 census. Suppliers on and off Railroad Avenue take orders from people who are not at a desk." },
      { h3: "Oil and gas field services", p: "Western Garfield County still has energy work. Crews are on lease roads when the office phone rings. Quotes and job paperwork follow them back." },
      { h3: "Visitor businesses at Rifle Falls and Rifle Gap", p: "Rifle Falls and Rifle Gap State Parks put weekend traffic through town on top of the highway traffic. A lodging desk or a guide service is answering park questions and local questions on the same line." },
    ],
    connect: [
      "Downtown is Railroad Avenue and 3rd Street. City Hall is at 202 Railroad Avenue. The industrial and airport side of town is not that same block.",
      "A field crew and a 3rd Street counter need different things from the phone, even when they are the same company.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Rifle sits between ranching and energy work. Can the same follow-up serve both?", a: "Only if the jobs look alike. A parts counter and a lease-road crew usually do not. The scoping call separates the quote path from the 'where is the crew' path before we automate either one." },
      { q: "People drive through for Rifle Falls and Rifle Gap. How should the website talk about that?", a: "State the hours and the way to call. Do not imply you are the park. If you rent gear or book a guide, say that in the words you approve, and use the same words on the phone." },
      { q: "Our shop is on Railroad Avenue and the yard is by the airport. Which one do you check?", a: "The address where the service has to work. If the phone and the internet are at the yard, that is the address. Railroad Avenue is the one customers see on the site." },
    ],
  },
  "grand-junction": {
    nearLead: "Delta is the nearest town on this site. Rifle and Glenwood Springs are east on I-70.",
    laneNote: "Downtown Main Street, Horizon Drive, and North Avenue are three commercial strips. A CMU-area service business is a fourth. We do not write one script for all of them.",
    who: [
      { h3: "Downtown Main Street businesses", p: "Grand Junction is the Mesa County seat, with 65,560 residents in the 2020 census. Downtown Main Street is the walkable district. A storefront there lives on foot traffic, events, and people who searched the city and then drove in." },
      { h3: "Horizon Drive and the highway services", p: "Horizon Drive is the I-70 hotel and restaurant strip. Calls are reservations, late check-ins, and directions off the highway. That is a different day than Main Street." },
      { h3: "North Avenue and the local service corridor", p: "North Avenue is the long commercial street for repairs, medical offices, and everyday services. Colorado Mesa University and the hospitals are the large employers around them. The small businesses in between still answer their own phones." },
    ],
    connect: [
      "City Hall is at 250 North 5th Street. A Main Street suite, a Horizon Drive hotel, and a North Avenue shop are three lookups.",
      "I-70, U.S. 50, and U.S. 6 all meet here. The highway a customer uses does not tell you which internet product the building can get.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Grand Junction is a city of 65,560, not a small downtown. Where do you actually work?", a: "The pages name three places on purpose: Downtown Main Street, Horizon Drive, and North Avenue. Tell us which one your customers use. We also work with businesses near Colorado Mesa University and the hospitals when that is the real address." },
      { q: "Is there a Grand Junction client story on this page?", a: "No. A second example may be added later if we have permission to name the business. Until then we do not name anyone in Grand Junction, and we do not claim a result number here. The only published numbers on this page are the Colorado Hot Tub figures, which are not a Grand Junction business." },
      { q: "We serve the whole valley, from Fruita to Palisade. Is one town page enough?", a: "This page is about Grand Junction. If the shop is in Fruita or Palisade, say so on the scoping call. We have not written separate pages for those towns." },
    ],
  },
  delta: {
    nearLead: "Grand Junction is the close city. Rifle and Glenwood Springs are farther up the highway.",
    laneNote: "Harvest week and a quiet January are not the same phone load for an orchard supplier. Main Street and a farm road east of town are not the same address.",
    who: [
      { h3: "Farm and orchard suppliers", p: "Delta County had 1,511 farms in the 2022 Census of Agriculture. Suppliers in Delta sell to those farms and to the orchards around Cedaredge. Orders pile up in harvest and go quiet after." },
      { h3: "Main Street shops", p: "Delta is the county seat, with 9,035 residents in the 2020 census. Downtown Main Street runs past City Hall at 360 Main Street. The chamber's public address is 301 Main Street. A shop between them still depends on people who drove in from the county, not only from the city." },
      { h3: "Businesses tied to the rivers and the forests", p: "The town sits where the Gunnison and Uncompahgre meet. The Forest Service headquarters for the Grand Mesa, Gunnison, and Uncompahgre is here. Crawford, to the east, is ranch country. Outfitters and suppliers serve those trips and those ranches." },
    ],
    connect: [
      "301 Main Street and 360 Main Street are downtown. A packing shed or a farm east of town is a different service address.",
      "Cedaredge and Crawford customers call Delta businesses. The call can be answered in Delta. The internet at the farm is a separate question.",
      "We do not list carriers on this page. What is available changes by address. On a scoping call we check the service address.",
    ],
    faqs: [
      { q: "Delta's economy is farms and orchards. What should automation touch first?", a: "Usually the questions that return every season: orders, hours, and whether you can deliver this week. We look at those on the scoping call. We do not start with a tool that the packing shed will not use in October." },
      { q: "Cedaredge is known for fruit and Crawford for cattle. Are those Delta businesses?", a: "They are Delta County, and a lot of them call Delta. This page is the Delta city page. If the address is Cedaredge or Crawford, tell us. We check that address, and we have not published a separate page for either town." },
      { q: "Fort Uncompahgre and the river are part of the town's story. Do you need that on our site?", a: "Only if your customers use those places to find you. The confluence and the reconstructed trading post explain where the town is. They are not a promise that a website will be found." },
    ],
  },
};
