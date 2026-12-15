const sharkRayDirectory = "https://www.ead.gov.ae/en/discover-our-biodiversity/sharks-and-rays";
const arcgisService = "https://arcgis.sdi.abudhabi.ae/agspublish/rest/services/OpenData/ADSDI_OpenData/MapServer";
const regionalDirectory = "https://www.earthsendangered.com/search-regions3.asp";
const uaeDirectory = "https://worldrainforests.com/biodiversity/en/united_arab_emirates/CR.html";
const eadProtectedAreas = "https://www.ead.gov.ae/en/discover-our-biodiversity/sheikh-zayed-protected-areas-network";
const eadEnvironmentReport = "https://www.ead.gov.ae/-/media/Project/EAD/EAD/Biodiversity/ADSOE-2024.pdf";

const conservation = { CR: "Critically endangered", EN: "Endangered", VU: "Vulnerable" };
const species = [
  {
    id: "hawksbill", name: "Hawksbill turtle", scientific: "Eretmochelys imbricata", group: "Turtles", status: "CR",
    position: [59, 53, 19, 24, 46, 37],
    about: "A sea turtle with a narrow, hooked beak that reaches into reef crevices for food.",
    habitat: "Coral reefs and rocky coastal areas.", diet: "Mostly sponges, along with other reef invertebrates.",
    local: "Abu Dhabi’s Marawah Marine Biosphere Reserve provides foraging habitat.",
    threats: "Incidental capture, degradation of reefs and nesting beaches, and illegal trade in shell products.",
    refs: [["EAD species profile", "https://www.ead.gov.ae/en/discover-our-biodiversity/amphibians-and-reptiles/hawksbill-turtle"]]
  },
  {
    id: "whale-shark", name: "Whale shark", scientific: "Rhincodon typus", group: "Sharks & rays", status: "EN",
    position: [75, 28, 33, 70, 44, 51],
    about: "The world’s largest fish is a filter feeder. Its pale spots form a pattern that can help identify individuals.",
    habitat: "Warm coastal and open waters.", diet: "Plankton, fish eggs and small schooling organisms.",
    local: "Environment Agency – Abu Dhabi features the species in its shark and ray guide.",
    threats: "Fishing interactions and vessel strikes that can injure animals feeding near the surface.",
    refs: [["EAD species profile", sharkRayDirectory + "/whale-shark"], ["FishBase assessment and biology", "https://www.fishbase.org/summary/Rhincodon_typus.html"]]
  },
  {
    id: "dugong", name: "Dugong", scientific: "Dugong dugon", group: "Marine mammals", status: "VU",
    position: [84, 51, 20, 24, 63, 40],
    about: "This marine mammal uses its downturned muzzle to graze on the seabed.",
    habitat: "Shallow coastal waters with seagrass meadows.", diet: "Seagrass.",
    local: "Abu Dhabi’s coastal seagrass meadows support dugongs in the Arabian Gulf, including within protected waters.",
    threats: "Loss of seagrass meadows, accidental capture in nets and vessel collisions.",
    refs: [["EAD species profile", "https://www.ead.gov.ae/en/discover-our-biodiversity/mammals/dugong"]]
  },
  {
    id: "hammerhead", name: "Great hammerhead", scientific: "Sphyrna mokarran", group: "Sharks & rays", status: "CR",
    position: [46, 25, 17, 73, 62, 41],
    about: "The largest hammerhead species has a broad, nearly straight head and a tall first dorsal fin.",
    habitat: "Warm coastal waters, continental shelves and waters offshore.", diet: "Rays, fish and crustaceans.",
    local: "EAD documents historical landings of great and scalloped hammerheads in Abu Dhabi.",
    threats: "Targeted fishing and incidental capture. Survival after capture can be low.",
    refs: [["EAD species profile", sharkRayDirectory + "/Great-Hammerhead-Shark"], ["Global assessment summary", "https://fish.gov.au/docs/SharkReport/2023_FRDC_Sphyrna_mokarran_final.pdf"]]
  },
  {
    id: "sawfish", name: "Green sawfish", scientific: "Pristis zijsron", group: "Sharks & rays", status: "CR",
    position: [56, 76, 23, 27, 80, 45],
    about: "This ray has a flattened body and an elongated, toothed snout called a rostrum.",
    habitat: "Shallow coasts, estuaries and muddy or sandy bottoms.", diet: "Small fish and bottom-dwelling prey.",
    local: "EAD reports a UAE record in 2016 and ongoing monitoring of this rare species.",
    threats: "Entanglement in fishing gear and loss of shallow coastal habitat.",
    refs: [["EAD sawfish profile", sharkRayDirectory + "/sawfish"], ["UAE threatened species directory", uaeDirectory]]
  },
  {
    id: "porcupine-ray", name: "Porcupine ray", scientific: "Urogymnus asperrimus", group: "Sharks & rays", status: "EN",
    position: [80, 76, 17, 74, 80, 37],
    about: "A broad, bottom-dwelling ray with a rough back covered in small thorn-like projections.",
    habitat: "Inshore waters with sandy bottoms and reefs.", diet: "Bottom-dwelling invertebrates and small fish.",
    local: "The UAE national assessment records it in inshore waters, with sightings reported as rare.",
    threats: "Incidental capture and degradation of coastal habitat.",
    refs: [["UAE National Red List assessment", "https://www.nationalredlist.org/assessments/nrld-329876"], ["FishBase global assessment", "https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=360&genusname=Urogymnus&speciesname=asperrimus"]]
  }
];

const habitats = [
  { id: 141, name: "Marine habitat", field: "HABITATTYPE",
    notes: "Baseline mapping from WorldView-2 imagery collected from 2011 to 2014. EAD reports 13 mapped marine habitat types and used field checks to support classification." },
  { id: 142, name: "Macroalgal communities", field: "HabitatType",
    notes: "Maps macroalgal communities around Abu Dhabi’s coast and islands. Macroalgae can occur alongside seagrass and reefs." },
  { id: 140, name: "Mangroves", field: "HabitatType",
    notes: "Maps natural and planted intertidal stands dominated by grey mangrove (Avicennia marina), from Khalifa Port to Sir Bani Yas." },
  { id: 123, name: "Coral reefs", field: "HabitatType",
    notes: "The service lists a coral reef polygon layer. Its record gives the geometry and fields. The survey date and methodology are unspecified in that record." },
  { id: 149, name: "Seagrass meadows", field: "HabitatType",
    notes: "EAD classifies seagrass as critical habitat. The layer maps subtidal areas with over 10% seagrass cover along Abu Dhabi’s coast and around its islands." },
  { id: 127, name: "Protected areas", field: "NAME_EN",
    notes: "Abu Dhabi’s protected-area polygon inventory. The service records English and Arabic site names and includes marine and terrestrial areas." },
  {id:146,name:"Saltmarsh",field:"HABITATTYPE",notes:"Salt-tolerant plants grow along tidal margins on the mainland and islands. EAD identifies saltmarsh as critical habitat in Abu Dhabi."}
];

const habitatSites = [
  {
    id: "eastern-mangroves", name: "Eastern Mangroves",
    lat: 24.451, lon: 54.429, location: "Mangrove National Park · Abu Dhabi city",
    about: "Tidal channels wind through a forest of grey mangroves (Avicennia marina). The trees tolerate salty water and their roots trap sediment. The park protects part of this intertidal habitat near Abu Dhabi city.",
    refs: [["EAD mangrove layer", arcgisService + "/140"], ["Khalifa University field site", "https://khazna.ku.ac.ae/ws/portalfiles/portal/16939920/MODELING_PLANT-SCALE_TRANSIENT_HYDRAULICS_IN_HYPERSALINE_MANGROVE_ECOSYSTEMS.pdf#page=35"]]
  },
  {
    id: "sir-bani-yas", name: "Sir Bani Yas mangroves",
    lat: 24.361, lon: 52.594, location: "Sir Bani Yas Island · Al Dhafra",
    about: "A published survey recorded grey mangroves here. The island is near the western end of the mangrove range described in Abu Dhabi’s official habitat layer.",
    refs: [["EAD mangrove layer", arcgisService + "/140"], ["Mangrove survey coordinates", "https://www.researchgate.net/publication/381380543_Mangroves_in_Egypt_and_the_Middle_East_current_status_threats_and_opportunities"]]
  },
  {
    id: "bu-tinah", name: "Bu Tinah seagrass",
    lat: 24.609, lon: 53.078, location: "Bu Tinah Shoal · Marawah reserve",
    about: "Shallow waters around Bu Tinah support seagrass meadows that provide feeding habitat for dugongs and green turtles. The shoal is in the core of the Marawah Marine Biosphere Reserve.",
    refs: [["IOSEA site account and habitat map", "https://www.cms.int/sites/default/files/basic_page_documents/IOSEA_Site_Network-Bu_Tinah_United_Arab_Emirates_20151106.pdf"], ["EAD seagrass layer", arcgisService + "/149"]]
  },
  {
    id: "ras-ghanada", name: "Ras Ghanada reef",
    lat: 24.848, lon: 54.690, location: "Ras Ghanada · Taweelah coast",
    about: "Researchers have surveyed coral communities and reef fish at this nearshore reef. Abu Dhabi’s environmental report identifies coral bleaching as a regional concern during periods of extreme heat.",
    refs: [["Published reef survey", "https://academic.oup.com/view-large/139871570"], ["EAD State of Environment report", eadEnvironmentReport], ["Abu Dhabi coral reef layer", arcgisService + "/123"]]
  },
  {
    id: "marawah", name: "Marawah Biosphere Reserve",
    lat: 24.432, lon: 53.243, location: "Marawah Marine Biosphere Reserve · Al Dhafra",
    about: "This UNESCO biosphere reserve protects a mix of shallow-water habitats, including seagrass, coral reefs, mangroves and tidal flats. EAD identifies the reserve as important for dugongs.",
    refs: [["EAD protected areas network", eadProtectedAreas], ["CBD description and representative location", "https://www.cbd.int/doc/recommendations/sbstta-20/full/sbstta-20-recs-en.pdf#page=16"]]
  },
  {
    id: "al-yasat", name: "Al Yasat Marine Protected Area",
    lat: 24.420, lon: 51.882, location: "Western Abu Dhabi · Al Dhafra",
    about: "This western reserve includes island waters with coral reefs and seagrass. EAD recognizes it for its wildlife as well as its cultural and historical significance.",
    refs: [["EAD protected areas network", eadProtectedAreas], ["Published representative coordinates", "https://doi.org/10.1080/00908320.2026.2687638"]]
  },
  {
    id: "bul-syayeef", name: "Bul Syayeef Wetland",
    lat: 24.300, lon: 54.333, location: "Bul Syayeef Marine Protected Area · west of Musaffah",
    about: "A Ramsar Wetland of International Importance. Its tidal flats and other coastal habitats support resident and migratory waterbirds, including greater flamingos.",
    refs: [["Ramsar site record", "https://rsis.ramsar.org/ris/2293"], ["EAD protected areas network", eadProtectedAreas]]
  }
];

const sources = [
  ["Abu Dhabi SDI ArcGIS service", arcgisService, "Official metadata for the habitat and protected area layers."],
  ["EAD State of Environment report", eadEnvironmentReport, "Abu Dhabi’s habitat maps and environmental context."],
  ["EAD protected areas network", eadProtectedAreas, "Protected-area descriptions from Environment Agency – Abu Dhabi."],
  ["Environment Agency – Abu Dhabi", sharkRayDirectory, "Regional species references, with species-specific links in each profile."],
  ["Earth’s Endangered Creatures", regionalDirectory, "Regional discovery index. Middle East listings are leads for further verification."],
  ["World Rainforests", uaeDirectory, "UAE listings from 2019, used as a historical cross-check for green sawfish. Some entries are specific to subpopulations."]
];
