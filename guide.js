const regionalInventory = "https://www.scad.gov.ae/documents/20122/2324250/Biodiversity%2520%2520Protected%2520Areas%2520Statistics%2520-%2520English%252015%252004.pdf/1e743c0c-eb87-94d0-982e-b02977d0a945?t=1684164235434";
const reefStudy = "https://www.moccae.gov.ae/assets/download/b621106b/Marine%20Pollution%20Bulletin.pdf.aspx#page=7";
const fisheriesStudy = "https://ead.gov.ae/-/media/Project/EAD/EAD/Documents/The-Status-of-Abu-Dhabi-Fisheries-and-Aquaculture-2025---ENG.pdf#page=19";
const grandBlue = "https://grandblueproject.com/marine-species-library/";
sources.push(
  ["Grand Blue Project",grandBlue,"The public guide inspired the profile categories. UAE entries are independently compiled."],
  ["Statistics Centre – Abu Dhabi",regionalInventory,"Historical marine fish and reptile records. Some names have changed since the survey."],
  ["EAD fisheries report",fisheriesStudy,"Local commercial names and recorded landings."],
  ["UAE coral survey",reefStudy,"Coral assemblages and survey sites."],
  ["iNaturalist","https://www.inaturalist.org/","Optional licensed photographs matched by scientific name. Photo locations can be outside the UAE."],
  ["GBIF","https://www.gbif.org/","Georeferenced occurrence records indexed for the UAE. Record density reflects observation effort."]
);
const habitatLabels=["Reef","Open water","Seagrass","Open water","Coast","Seabed"];
species.forEach((item,i)=>item.zone=habitatLabels[i]);
const pressures={
  Fish:"Fishing pressure and changes to feeding or nursery habitats.",
  "Sharks & rays":"Targeted fishing and incidental capture in fishing gear.",
  Turtles:"Fishing gear, marine litter and disturbance of nesting beaches.",
  "Sea snakes":"Incidental capture in trawls and other fishing gear.",
  "Marine mammals":"Fishing-net entanglement, disturbance and vessel collisions.",
  Corals:"Heat stress can cause bleaching. Sediment can smother polyps.",
  Seagrasses:"Dredging, anchoring and reduced light can damage meadows."
};
const additions=[
  [
    "Fish",
    "Golden trevally",
    "Gnathanodon speciosus",
    "Coast",
    "Juveniles have dark bars across a golden body and sometimes travel beside larger animals.",
    "Crustaceans and small fish"
  ],
  [
    "Fish",
    "Painted sweetlips",
    "Diagramma pictum",
    "Reef",
    "Bold stripes on young fish give way to a spotted pattern as they grow.",
    "Bottom-dwelling invertebrates"
  ],
  [
    "Fish",
    "Snubnose emperor",
    "Lethrinus borbonicus",
    "Seabed",
    "A short rounded snout distinguishes this emperor from its more pointed relatives.",
    "Crabs and molluscs"
  ],
  [
    "Fish",
    "Spangled emperor",
    "Lethrinus nebulosus",
    "Seabed",
    "Blue speckles cover its flanks. In UAE markets it is often called sheri.",
    "Shellfish and small fish"
  ],
  [
    "Fish",
    "Narrow-barred Spanish mackerel",
    "Scomberomorus commerson",
    "Open water",
    "The long body carries thin vertical bars. Abu Dhabi fisheries reports call it kanaad.",
    "Schooling fish"
  ],
  [
    "Fish",
    "Orange-spotted grouper",
    "Epinephelus coioides",
    "Reef",
    "Known locally as hamour, this ambush predator has orange spots above broad dusky bands.",
    "Fish and crustaceans"
  ],
  [
    "Fish",
    "White-spotted spinefoot",
    "Siganus canaliculatus",
    "Seagrass",
    "Small pale spots dot the flanks of this grazing rabbitfish.",
    "Algae and seagrass"
  ],
  [
    "Fish",
    "Goldlined seabream",
    "Rhabdosargus sarba",
    "Coast",
    "A deep silver body carries faint golden lines along the scales.",
    "Molluscs and crustaceans"
  ],
  [
    "Fish",
    "Giant sea catfish",
    "Arius thalassinus",
    "Seabed",
    "Long sensory barbels help this catfish search soft bottoms for prey.",
    "Fish and crustaceans"
  ],
  [
    "Fish",
    "Yellowtail scad",
    "Atule mate",
    "Open water",
    "This streamlined schooling fish has a yellow forked tail and a dark mark near the gill cover.",
    "Plankton and small fish"
  ],
  [
    "Fish",
    "Orange-spotted trevally",
    "Flavocaranx bajad",
    "Reef",
    "Small orange spots run along the silver sides. Older lists use Carangoides bajad.",
    "Small fish and crustaceans"
  ],
  [
    "Fish",
    "Strongspine silver-biddy",
    "Gerres longirostris",
    "Coast",
    "Its mouth extends down and forward to pick prey from sediment.",
    "Small bottom invertebrates"
  ],
  [
    "Fish",
    "Blackspotted rubberlip",
    "Plectorhinchus gaterinus",
    "Reef",
    "Adults have small black spots on the body and yellow fins.",
    "Crabs and other invertebrates"
  ],
  [
    "Fish",
    "Sordid sweetlips",
    "Plectorhinchus sordidus",
    "Reef",
    "Thick lips and a dusky body help distinguish adults sheltering near rocky reefs.",
    "Bottom invertebrates"
  ],
  [
    "Fish",
    "Pink-ear emperor",
    "Lethrinus lentjan",
    "Seabed",
    "Look for a red patch near the rear edge of the gill cover.",
    "Crustaceans and molluscs"
  ],
  [
    "Fish",
    "Smalltooth emperor",
    "Lethrinus microdon",
    "Seabed",
    "This long-snouted emperor hunts over sand near reef edges.",
    "Fish and crustaceans"
  ],
  [
    "Fish",
    "Blackspot snapper",
    "Lutjanus ehrenbergii",
    "Coast",
    "Known locally as naiser, it has a dark flank spot and fine yellow stripes.",
    "Small fish and invertebrates"
  ],
  [
    "Fish",
    "Dory snapper",
    "Lutjanus fulviflamma",
    "Reef",
    "Yellow fins and a dark spot near the lateral line stand out in a school.",
    "Fish and crustaceans"
  ],
  [
    "Fish",
    "Bluespot mullet",
    "Crenimugil seheli",
    "Coast",
    "A blue-grey mark appears near the pectoral fin. The survey lists Valamugil seheli.",
    "Algae and organic particles"
  ],
  [
    "Fish",
    "Blackstreak monocle bream",
    "Scolopsis taeniatus",
    "Seabed",
    "A dark lengthwise stripe runs through the upper half of this slender bream.",
    "Small seabed invertebrates"
  ],
  [
    "Fish",
    "Yellowbar angelfish",
    "Pomacanthus maculosus",
    "Reef",
    "Adults have a large yellow patch on a deep blue body.",
    "Sponges and other attached invertebrates"
  ],
  [
    "Fish",
    "Twobar seabream",
    "Acanthopagrus bifasciatus",
    "Reef",
    "Two dark vertical bars cross the head, one passing through the eye.",
    "Shellfish and crustaceans"
  ],
  [
    "Fish",
    "King soldierbream",
    "Argyrops spinifer",
    "Seabed",
    "Young fish have elongated dorsal spines rising above a deep pinkish body.",
    "Bottom invertebrates"
  ],
  [
    "Fish",
    "Great barracuda",
    "Sphyraena barracuda",
    "Open water",
    "A projecting lower jaw and widely spaced dorsal fins mark this fast ambush predator.",
    "Fish"
  ],
  [
    "Sharks & rays",
    "Mottled eagle ray",
    "Aetomylaeus maculatus",
    "Coast",
    "Pale markings cover a broad wing-shaped disc with a projecting snout.",
    "Shellfish and crustaceans"
  ],
  [
    "Sharks & rays",
    "Banded eagle ray",
    "Aetomylaeus nichofii",
    "Coast",
    "Faint crossbars mark the back of this shallow-water eagle ray.",
    "Bottom invertebrates"
  ],
  [
    "Sharks & rays",
    "Scalloped hammerhead",
    "Sphyrna lewini",
    "Open water",
    "The front edge of the head has several distinct indentations.",
    "Fish, squid and rays"
  ],
  [
    "Sharks & rays",
    "Sandbar shark",
    "Carcharhinus plumbeus",
    "Coast",
    "Its first dorsal fin is especially tall in proportion to its body.",
    "Fish and crustaceans"
  ],
  [
    "Sharks & rays",
    "Reticulate whipray",
    "Himantura uarnak",
    "Seabed",
    "A network of dark markings covers the disc of mature rays.",
    "Crabs and shrimp"
  ],
  [
    "Sharks & rays",
    "Blotched fantail ray",
    "Taeniurops meyeni",
    "Reef",
    "Large irregular dark blotches mark a rounded disc. The survey uses Taeniura meyeni.",
    "Bottom invertebrates and fish"
  ],
  [
    "Sharks & rays",
    "Hooktooth shark",
    "Chaenogaleus macrostoma",
    "Coast",
    "This slender coastal shark has a long snout and distinctive curved lower teeth.",
    "Fish and cephalopods"
  ],
  [
    "Sharks & rays",
    "Whitespotted wedgefish",
    "Rhynchobatus djiddensis",
    "Seabed",
    "This ray combines a wedge-shaped head with a shark-like tail and pale spots.",
    "Crabs, molluscs and fish"
  ],
  [
    "Turtles",
    "Green turtle",
    "Chelonia mydas",
    "Seagrass",
    "Adults often graze in the shallow meadows of Abu Dhabi. The shell is smooth and oval.",
    "Mostly seagrass and algae in adults"
  ],
  [
    "Turtles",
    "Loggerhead turtle",
    "Caretta caretta",
    "Coast",
    "A large head houses strong jaws that crush hard-shelled prey.",
    "Crabs and molluscs"
  ],
  [
    "Turtles",
    "Olive ridley turtle",
    "Lepidochelys olivacea",
    "Open water",
    "The nearly circular shell has an olive-grey colour and several pairs of side plates.",
    "Crustaceans and other invertebrates"
  ],
  [
    "Turtles",
    "Leatherback turtle",
    "Dermochelys coriacea",
    "Open water",
    "Seven longitudinal ridges run along a flexible shell covered in skin.",
    "Jellyfish and other gelatinous animals"
  ],
  [
    "Sea snakes",
    "Ornate sea snake",
    "Hydrophis ornatus",
    "Coast",
    "Dark saddles contrast with a paler body and a flattened swimming tail.",
    "Fish"
  ],
  [
    "Sea snakes",
    "Annulated sea snake",
    "Hydrophis cyanocinctus",
    "Coast",
    "Dark rings encircle its slender neck and continue along the body.",
    "Eels and other elongated fish"
  ],
  [
    "Sea snakes",
    "Arabian Gulf sea snake",
    "Hydrophis lapemoides",
    "Seabed",
    "Dark bands cross the body of this Gulf species over shallow coastal bottoms.",
    "Small fish"
  ],
  [
    "Sea snakes",
    "Slender sea snake",
    "Hydrophis gracilis",
    "Seabed",
    "A tiny head and narrow forebody allow access to prey in burrows.",
    "Burrowing eels"
  ],
  [
    "Sea snakes",
    "Yellow sea snake",
    "Hydrophis spiralis",
    "Coast",
    "A long yellowish body is broken by narrow black bands.",
    "Eels"
  ],
  [
    "Sea snakes",
    "Yellow-bellied sea snake",
    "Hydrophis platurus",
    "Open water",
    "The dark back contrasts sharply with a yellow belly. The inventory uses Pelamis platurus.",
    "Small surface fish"
  ],
  [
    "Marine mammals",
    "Indo-Pacific bottlenose dolphin",
    "Tursiops aduncus",
    "Coast",
    "Adults can develop dark spotting on the underside. EAD monitors this dolphin in Abu Dhabi waters.",
    "Fish and squid"
  ],
  [
    "Marine mammals",
    "Indian Ocean humpback dolphin",
    "Sousa plumbea",
    "Coast",
    "The dorsal fin sits on a conspicuous raised hump. These dolphins frequent shallow coastal waters.",
    "Fish and cephalopods"
  ],
  [
    "Corals",
    "Maze coral",
    "Platygyra daedalea",
    "Reef",
    "Winding ridges form a maze of shared valleys across a stony colony.",
    "Energy from symbiotic algae and captured plankton"
  ],
  [
    "Corals",
    "Lobe coral",
    "Porites lobata",
    "Reef",
    "Rounded lobes grow together into massive colonies dotted with tiny polyps.",
    "Symbiotic algae and plankton"
  ],
  [
    "Corals",
    "Harrison’s coral",
    "Porites harrisoni",
    "Reef",
    "Thick columns rise from a common base, creating shelter between branches.",
    "Symbiotic algae and plankton"
  ],
  [
    "Corals",
    "Yellow porous coral",
    "Porites lutea",
    "Reef",
    "Colonies form large rounded mounds with closely packed corallites.",
    "Symbiotic algae and plankton"
  ],
  [
    "Seagrasses",
    "Dugong grass",
    "Halophila ovalis",
    "Seagrass",
    "Pairs of oval leaves emerge from runners just beneath the sediment.",
    "Photosynthesis"
  ],
  [
    "Seagrasses",
    "Narrow-leaf seagrass",
    "Halodule uninervis",
    "Seagrass",
    "Long ribbon-like leaves have distinctive teeth at the tips.",
    "Photosynthesis"
  ],
  [
    "Seagrasses",
    "Stipulated seagrass",
    "Halophila stipulacea",
    "Seagrass",
    "Small paired leaves have fine cross veins and sheaths near their bases.",
    "Photosynthesis"
  ]
];
for(const [group,name,scientific,zone,about,diet] of additions){
  const id=scientific.toLowerCase().replaceAll(" ","-");
  let local="Recorded in Abu Dhabi’s historical biodiversity inventory. Current local abundance is unknown.";
  let refs=[["Abu Dhabi inventory",regionalInventory]];
  if(group==="Marine mammals"){
    local="Documented by Environment Agency – Abu Dhabi in coastal waters.";
    refs=[["EAD dolphin profile","https://www.ead.gov.ae/en/Discover-Our-Biodiversity/Mammals/"+name.replaceAll(" ","-")]];
  }else if(group==="Corals"){
    local="Recorded in the UAE reef survey. Identification can require close study of the skeleton.";
    refs=[["UAE coral survey",reefStudy]];
  }else if(group==="Seagrasses"){
    local="One of three species identified in the Abu Dhabi seagrass layer description.";
    refs=[["EAD seagrass layer",arcgisService+"/149"]];
  }else if(["Flavocaranx bajad","Epinephelus coioides","Scomberomorus commerson","Lutjanus ehrenbergii"].includes(scientific)){
    refs.push(["EAD fisheries report",fisheriesStudy]);
  }
  if(group==="Fish"||group==="Sharks & rays")refs.push(["FishBase","https://www.fishbase.se/summary/"+id+".html"]);
  species.push({id,group,name,scientific,zone,habitat:zone,about,diet,local,refs,threats:pressures[group]});
}
