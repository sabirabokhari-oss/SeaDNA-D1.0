const scene = document.querySelector(".hero");
const sceneAnimals = document.querySelector("#ocean-animals");
const cards = document.querySelector("#cards");
const filters = document.querySelector("#filters");
const results = document.querySelector("#results");
const profile = document.querySelector("#profile");
const profileContent = document.querySelector("#profile-content");
const profileClose = document.querySelector("#close-profile");
const motion = document.querySelector("#motion");
const layerOptions = document.querySelector("#layers");
const layerInfo = document.querySelector("#layer-info");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let selectedSpecies = 0;
let profileTrigger;
let motionOverride;

const lookup=document.querySelector("#lookup");
const zone=document.querySelector("#zone");
const order=document.querySelector("#order");
const more=document.querySelector("#more-species");
const allGroup="All species";
let chosenGroup=allGroup;
let matches=species;
let shown=12;
const photos=new Map();
const photoQueue=new Set();
let busy=false;
const statusNames={lc:"Least concern",nt:"Near threatened",vu:"Vulnerable",en:"Endangered",cr:"Critically endangered",dd:"Data deficient"};
function paintPhoto(animal){
  const record=photos.get(animal.id);
  if(!record)return;
  for(const holder of document.querySelectorAll('[data-photo="'+animal.id+'"]')){
    if(record.url&&!holder.querySelector("img")){
      const image=new Image();
      image.alt=animal.name;
      image.onload=()=>{
        if(!holder.isConnected)return;
        holder.replaceChildren(image);
        const credit=document.createElement("small");
        credit.textContent=record.credit;
        holder.append(credit);
      };
      image.src=record.url;
    }
  }
  const info=document.querySelector("#photo-info");
  if(info&&species[selectedSpecies]===animal){
    info.replaceChildren();
    if(record.status){
      const line=document.createElement("p");
      line.textContent="Global status via iNaturalist · "+record.status;
      info.append(line);
    }
    if(record.taxon){
      const a=document.createElement("a");
      a.href="https://www.inaturalist.org/taxa/"+record.taxon;
      a.target="_blank";
      a.rel="noopener";
      a.textContent="iNaturalist species and media";
      a.className="text-link";
      info.append(a);
    }
  }
}
async function processPhotos(){
  if(busy)return;
  busy=true;
  while(photoQueue.size){
    const animal=photoQueue.values().next().value;
    photoQueue.delete(animal);
    if(photos.has(animal.id)||!document.querySelector('[data-photo="'+animal.id+'"]'))continue;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),7000);
    try{
      const params=new URLSearchParams({q:animal.scientific,rank:"species",is_active:true,per_page:10});
      const response=await fetch("https://api.inaturalist.org/v1/taxa?"+params,{signal:controller.signal});
      if(!response.ok)break;
      const taxon=(await response.json()).results.find(t=>t.name===animal.scientific);
      const photo=taxon?.default_photo;
      const record={taxon:taxon?.id};
      if(["cc0","cc-by","cc-by-sa"].includes(photo?.license_code)&&photo.attribution&&photo.medium_url?.startsWith("https://")){
        record.url=photo.medium_url;
        record.credit=photo.attribution;
      }
      const status=taxon?.conservation_status;
      if(status&&!status.place_id&&/IUCN/i.test(status.authority||""))record.status=statusNames[status.status?.toLowerCase()];
      photos.set(animal.id,record);
      paintPhoto(animal);
    }catch{break}
    finally{clearTimeout(timer)}
    await new Promise(resolve=>setTimeout(resolve,1100));
  }
  busy=false;
}
function requestPhoto(animal){
  if(photos.has(animal.id))return paintPhoto(animal);
  photoQueue.add(animal);
  processPhotos();
}
const art = animal => `<img src="assets/${animal.id}.png" alt="">`;
const badge=animal=>animal.status?`<span class="badge" data-status="${animal.status}">${conservation[animal.status]}</span>`:`<span class="badge">${animal.group} · ${animal.zone}</span>`;
const link = ([label, url]) => `<a class="text-link" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;

const naturalHistory={
hawksbill:[
"Tropical reefs worldwide. Young turtles also drift in offshore currents.","Abu Dhabi","Marawah Marine Biosphere Reserve","Arabian Gulf",
"Amber, brown and gold","Marbled shell plates overlap like roof tiles. A narrow hooked beak reaches into reef crevices.","Adults typically 76–89 cm in shell length","Long front flippers provide thrust. Rear flippers steer.","Air through lungs","Tropical and subtropical",
"Carnivore · sponge specialist","Sea sponges","Anemones and other reef invertebrates","Selective grazing helps limit competition between sponges and corals.","Estimated 50–60 years",
"Females dig nests above the high tide line. Hatchlings swim offshore and spend their first years among floating material. As they grow, they settle on coastal reefs. Maturity can take 20–35 years. Adult females migrate back to nesting regions and may lay several clutches in one season.",
"Late maturity slows recovery when adults are lost.","NOAA Fisheries","https://www.fisheries.noaa.gov/species/hawksbill-turtle"],
"whale-shark":[
"Wide-ranging migrant across warm oceans. Feeding aggregations follow seasonal food supplies.","Abu Dhabi","Regional monitoring by EAD","Arabian Gulf",
"Blue-grey above, pale below","White spots and bars form individual patterns. A broad, flat head carries a wide mouth at the front.","Large individuals exceed 12 m total length","Slow lateral body waves drive a large tail fin.","Dissolved oxygen through gills","Tropical and warm temperate surface waters, with dives into colder water",
"Filter-feeding carnivore","Zooplankton including small crustaceans","Fish eggs and small schooling fish","Filters concentrations of drifting prey and moves nutrients between feeding grounds.","Possibly over 100 years, with considerable uncertainty",
"Embryos develop inside egg cases retained by the mother and hatch internally. She gives birth to live pups. Very young sharks are seldom observed. Juveniles gather where food is concentrated, while mature sharks travel across ocean basins. Where most births occur remains uncertain.",
"Slow growth and late maturity increase vulnerability to adult mortality.","Florida Museum","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/whale-shark/"],
dugong:[
"Coastal Indo-Pacific, including the Arabian Gulf. Movements follow shallow grazing grounds.","Abu Dhabi","Coastal seagrass meadows","Arabian Gulf",
"Grey to brown-grey","Mostly uniform skin, a downturned muzzle, small foreflippers and a forked tail.","Adults typically 2.4–3 m total length","The horizontal tail moves up and down. Foreflippers steer during grazing.","Air through lungs, using nostrils on top of the snout","Tropical and subtropical coastal waters",
"Herbivore · bottom grazer","Soft seagrasses such as Halophila","Other seagrasses, including roots and rhizomes","Feeding trails change the mix and regrowth of plants in seagrass meadows.","Around 70 years or more",
"After a pregnancy of roughly 13–15 months, a female usually gives birth to one calf. The calf nurses and travels with its mother, gradually learning to graze. Young dugongs take years to mature. Several years can pass between calves, so populations recover slowly after losses.",
"Long intervals between calves make adult survival especially important.","Convention on Migratory Species","https://dugong.cms.int/about/faq-dugong"],
hammerhead:[
"Tropical and warm temperate seas worldwide. Adults move between coastal shelves and deeper water.","Abu Dhabi","Historical fishery landings only","Arabian Gulf region",
"Grey-brown above and white below","A broad hammer-shaped head has a nearly straight front edge with a central notch. The first dorsal fin is tall and curved.","Reported maximum 6.1 m total length","Powerful lateral tail strokes propel the shark. The broad head assists manoeuvring.","Dissolved oxygen through gills","Tropical and warm temperate",
"Carnivore · large predator","Rays, including stingrays","Other sharks, bony fish and crustaceans","A high-level predator that feeds on other predators as well as bottom-dwelling prey.","Estimated 20–30 years",
"Embryos initially use yolk, then receive nourishment through a placental connection. After about 11 months the female gives birth to live pups. Young sharks hunt independently. As they grow they can tackle larger rays and travel widely between feeding grounds.",
"Capture stress can kill individuals even when fishers release them.","Florida Museum","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/great-hammerhead/"],
sawfish:[
"Fragmented coastal populations in the Indo-West Pacific. Young sawfish use sheltered shallows.","Unspecified in the cited record","UAE record from 2016","Specific water body unconfirmed",
"Olive-brown above with a pale underside","An elongated flattened snout carries widely spaced teeth along both edges. Gill openings underneath identify it as a ray.","Reported up to about 7 m total length, including the saw","Side-to-side tail strokes drive a shark-like body along the bottom.","Gills beneath the head, with water intake through openings behind the eyes","Tropical and subtropical coastal waters",
"Carnivore · bottom predator","Small fish","Crustaceans and other bottom fauna","Detects prey using electrical signals and sweeps its saw sideways to strike fish.","Reliable species-specific estimate unavailable",
"Young develop inside the female and are born alive. A temporary covering protects the mother from the teeth on the pups’ saws. Juveniles use shallow coastal nursery areas before moving into a wider range of habitats as they grow. Reproductive intervals remain poorly documented.",
"The toothed snout catches easily in nets, including those set for other fish.","Australian fisheries assessment","https://fish.gov.au/docs/SharkReport/FRDC_Pristis_zijsron.pdf"],
"porcupine-ray":[
"Patchy distribution across tropical Indo-Pacific coasts and parts of the eastern Atlantic.","No specific emirate confirmed here","Rare inshore records in the national assessment","UAE coastal waters",
"Grey, sandy brown or pale brown","A rounded disc bears prominent thorns and rough skin. The slender tail lacks a venomous sting.","Reported maximum disc width 147 cm, measured across the fins","Waves travel along the enlarged pectoral fins, lifting the disc above the bottom.","Gills underneath the disc. Openings behind the eyes admit water while resting.","Warm tropical shallows",
"Carnivore · seabed forager","Bottom-dwelling crustaceans and worms","Small fish","Disturbs surface sediments as it searches for buried prey.","Reliable species-specific estimate unavailable",
"Embryos develop within the female, initially using yolk and later receiving additional nourishment from uterine secretions. The young are born alive and forage independently. Reliable estimates of gestation, litter frequency and age at maturity in UAE waters remain limited.",
"Shallow feeding grounds overlap with fishing activity. Limited population data make changes difficult to measure.","FishBase","https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=360&genusname=Urogymnus&speciesname=asperrimus"]
};
const fieldRecords={"gnathanodon-speciosus":["120","Gold fading to silver","Sandy lagoons and reef margins","Young fish often shelter beside large animals. Adults probe sand with fleshy lips.","LC","https://www.fishbase.se/summary/Gnathanodon-speciosus.html",0],"diagramma-pictum":["100F","Silver-grey with dark dots","Sheltered reefs and sandy channels","Striped juveniles shelter near cover. Spotted adults leave daytime refuges to forage at night.","?","https://www.fishbase.se/summary/Diagramma-pictum.html",1],"lethrinus-borbonicus":["40","Grey-brown with pale sides","Sand and rubble beside reefs","As the jaws grow stronger, the fish can crush larger hard-shelled prey.","LC","https://www.fishbase.se/summary/Lethrinus-borbonicus.html",2],"lethrinus-nebulosus":["87","Olive-grey with blue spots","Seagrass beds and sandy reef flats","Juveniles shelter in shallow vegetation before ranging across open feeding grounds.","LC","https://www.fishbase.se/summary/Lethrinus-nebulosus.html",3],"scomberomorus-commerson":["240F","Steel blue and silver","Coastal channels and shelf waters","Larvae drift near the surface. Adults follow schools of baitfish along the coast.","NT","https://www.fishbase.se/summary/Scomberomorus-commerson.html",4],"epinephelus-coioides":["120","Brown with orange spots","Estuaries, mangrove channels and rocky reefs","Juveniles use estuaries as nurseries. Many mature as females and some later become males.","LC","https://www.fishbase.se/summary/Epinephelus-coioides.html",5],"siganus-canaliculatus":["40","Olive with white spots","Seagrass flats and sheltered lagoons","Young fish form grazing schools. Eggs attach to submerged surfaces before larvae enter the water column.","LC","https://www.fishbase.se/summary/Siganus-canaliculatus.html",6],"rhabdosargus-sarba":["80","Silver with golden stripes","Estuaries, seagrass and surf zones","Shallow estuaries shelter juveniles. Larger fish forage over broader areas of the coast.","LC","https://www.fishbase.se/summary/Rhabdosargus-sarba.html",7],"arius-thalassinus":["185","Steel grey with a pale belly","Muddy coastal shelves and estuaries","Males carry large fertilised eggs in the mouth, protecting the developing young until release.","LC","https://www.fishbase.se/summary/Netuma-thalassina.html",8],"atule-mate":["30","Bright silver and yellow","Bays and surface waters near reefs","Growing juveniles join schools that track drifting food and provide prey for larger fish.","LC","https://www.fishbase.se/summary/Atule-mate.html",9],"flavocaranx-bajad":["55","Silver with orange spots","Reef slopes and adjacent open water","Adults patrol reef edges singly or in groups, moving into open water to chase prey.","LC","https://www.fishbase.se/summary/Flavocaranx-bajad.html",10],"gerres-longirostris":["44.5","Silvery with a dark back","Shallow sand flats and estuaries","Small juveniles gather in protected shallows. Adults sift sediment using an extendable mouth.","LC","https://www.fishbase.se/summary/Gerres-longirostris.html",11],"plectorhinchus-gaterinus":["50","Pale grey, black and yellow","Reef ledges and sandy margins","Young fish have different markings from adults. Mature fish shelter together during daylight and feed after dusk.","LC","https://www.fishbase.se/summary/Plectorhinchus-gaterinus.html",12],"plectorhinchus-sordidus":["60","Dusky brown to charcoal","Rocky ledges and inshore reefs","Adults spend daylight hours close to cover and search adjacent soft bottoms for prey at night.","LC","https://www.fishbase.se/summary/Plectorhinchus-sordidus.html",13],"lethrinus-lentjan":["52","Silver-grey with a red ear patch","Seagrass, sand and coral margins","Young fish use shallow lagoons. Larger individuals move between deeper reefs and sand flats.","LC","https://www.fishbase.se/summary/Lethrinus-lentjan.html",14],"lethrinus-microdon":["80","Grey with a paler underside","Sandy slopes beside reefs","A long snout and pointed teeth help larger individuals seize mobile prey along reef edges.","LC","https://www.fishbase.se/summary/Lethrinus-microdon.html",15],"lutjanus-ehrenbergii":["35","Silver with yellow lines","Mangrove creeks and sheltered reefs","Young snappers shelter among roots and in shallow creeks before moving to nearby reefs.","LC","https://www.fishbase.se/summary/Lutjanus-ehrenbergii.html",16],"lutjanus-fulviflamma":["50","Silver with yellow fins","Mangroves, lagoons and reef slopes","Juveniles use brackish creeks. Adults form daytime schools and disperse to feed at night.","LC","https://www.fishbase.se/summary/Lutjanus-fulviflamma.html",17],"crenimugil-seheli":["60","Blue-grey and silver","Tidal flats and shallow lagoons","Young mullet form schools inshore. Feeding on fine organic matter transfers energy from sediment into the food web.","LC","https://www.fishbase.se/summary/Crenimugil-seheli.html",18],"scolopsis-taeniatus":["36","Pale silver with a dark stripe","Sand and rubble near reefs","After settling, young fish begin searching the seabed for small prey, often staying close to shelter.","LC","https://www.fishbase.se/summary/Scolopsis-taeniatus.html",19],"pomacanthus-maculosus":["50S","Deep blue and yellow","Rocky and coral reefs","Juveniles have curved pale stripes. The conspicuous yellow flank patch develops as the fish grows.","LC","https://www.fishbase.se/summary/Pomacanthus-maculosus.html",20],"acanthopagrus-bifasciatus":["40","Silver with paired black bars","Rocky shores and reef flats","Growing jaws allow this seabream to break open shellfish attached to hard surfaces.","LC","https://www.fishbase.se/summary/Acanthopagrus-bifasciatus.html",21],"argyrops-spinifer":["80","Pink to silvery red","Sand and mud on the shelf","The trailing dorsal spines are particularly striking in the young. Adults often forage farther offshore.","LC","https://www.fishbase.se/summary/Argyrops-spinifer.html",22],"sphyraena-barracuda":["200","Silver with dark blotches","Mangrove fringes, reefs and offshore waters","Young barracuda shelter in shallow vegetation. Large adults often hunt alone from the edge of a reef.","LC","https://www.fishbase.se/summary/Sphyraena-barracuda.html",23],"aetomylaeus-maculatus":["200D","Brown with pale spots","Shallow continental shelves","Broad fins carry the ray over sand where its dental plates crush shelled prey.","EN","https://www.fishbase.se/summary/Aetomylaeus-maculatus.html",24],"aetomylaeus-nichofii":["65D","Olive-brown with pale bands","Inshore sand flats","Young rays emerge fully formed. The pale bands across the disc can become less distinct with age.","VU","https://www.fishbase.se/summary/Aetomylaeus-nichofii.html",25],"sphyrna-lewini":["430","Grey above and white below","Coastal nurseries and offshore slopes","Pups use shallow bays before moving offshore. Larger sharks may form schools near steep underwater slopes.","CR","https://www.fishbase.se/summary/Sphyrna-lewini.html",26],"carcharhinus-plumbeus":["300","Bronze-grey with a white belly","Sandy bays and continental shelves","Females return to coastal nursery areas to give birth. Juveniles can revisit the same bays over successive seasons.","EN","https://www.fishbase.se/summary/Carcharhinus-plumbeus.html",27],"himantura-uarnak":["200D","Tan with a fine dark network","Sandy lagoons and reef flats","Dark juvenile spots develop into a complex network. Historical records can be confused with closely related whiprays.","EN","https://www.fishbase.se/summary/Himantura-uarnak.html",28],"taeniurops-meyeni":["330","Grey with black blotches","Reef caves, lagoons and sandy slopes","The young are independent at birth. Larger rays rest under ledges and move over sand to hunt.","VU","https://www.fishbase.se/summary/Taeniurops-meyeni.html",29],"chaenogaleus-macrostoma":["100","Grey with a pale underside","Turbid coastal shelf waters","Small litters and a coastal distribution make this shark sensitive to repeated capture in nearshore nets.","VU","https://www.fishbase.se/summary/Chaenogaleus-macrostoma.html",30],"rhynchobatus-djiddensis":["310","Grey-brown with white spots","Sandy shelf bottoms beside reefs","Young wedgefish have conspicuous markings. Historical records need care because several wedgefish look similar.","CR","https://www.fishbase.se/summary/Rhynchobatus-djiddensis.html",31],"chelonia-mydas":["Adults about 90–120 cm shell length","Olive to marbled brown","Seagrass meadows and rocky algal beds","Young green turtles eat a mixed diet offshore. Many later move to shallow grazing areas. Mature females migrate between feeding grounds and nesting beaches, often returning to their natal region.","LC","https://www.fisheries.noaa.gov/species/green-turtle",32],"caretta-caretta":["Adults about 90 cm shell length","Reddish brown","Coastal shelves and offshore currents","Hatchlings spend early years in drifting offshore habitat. Many juveniles later move onto continental shelves, where powerful jaws allow them to crush shellfish. Adults migrate to breeding areas.","VU","https://www.fisheries.noaa.gov/species/loggerhead-turtle",33],"lepidochelys-olivacea":["Adults about 60–75 cm shell length","Olive-grey","Offshore feeding areas and coastal bays","Some females nest together in large events called arribadas, while others nest alone. After hatching, young turtles enter open water. Adults may travel considerable distances between nesting seasons.","VU","https://www.fisheries.noaa.gov/species/olive-ridley-turtle",34],"dermochelys-coriacea":["Adults about 150–180 cm shell length","Blue-black with pale flecks","Open ocean and jellyfish aggregations","Hatchlings head offshore. As they grow, leatherbacks can exploit cooler feeding grounds. Adults migrate across ocean basins to follow gelatinous prey and return to warm beaches to breed.","VU","https://www.fisheries.noaa.gov/species/leatherback-turtle",35],"hydrophis-ornatus":["163","Pale grey with dark saddles","Coastal waters and soft bottoms","Independent young must surface for air from birth. The contrasting dorsal saddles help distinguish this species from evenly ringed snakes.","LC","https://www.afma.gov.au/sites/default/files/2023-02/protected-species-id-guide.pdf#page=85",36],"hydrophis-cyanocinctus":["190","Yellow-grey with dark rings","Shallow bays and estuarine channels","A narrow head helps the snake probe crevices for elongated prey. Ring patterns can change as the animal grows.","LC","https://www.sealifebase.ca/FieldGuide/FieldGuideSummary.php?c_code=682&genusname=Hydrophis&speciesname=cyanocinctus",37],"hydrophis-lapemoides":["129.6","Grey to yellow with dark bars","Shallow Gulf waters over sand or mud","The young are born at sea. Similar banded species occur in the region, so reliable identification can require scale counts.","LC","https://www.sealifebase.ca/FieldGuide/FieldGuideSummary.php?GenusName=Hydrophis&SpeciesName=lapemoides&print=&sps=",38],"hydrophis-gracilis":["Average about 91 cm total length","Pale grey with darker bands","Soft coastal sediment and eel burrows","The tiny head and slender front of the body allow the snake to follow prey into narrow burrows while the broader rear body provides thrust.","LC","https://www.biosch.hku.hk/ecology/hkreptiles/snake/Hydrophis_gracilis.html",39],"hydrophis-spiralis":["Can exceed 2 m in total length","Yellow with thin black rings","Shallow shelf waters and muddy coasts","The long body and slender head help this species search for eels. Young are born in water and begin independent feeding.","LC","https://sealifebase.nrm.se/FieldGuide/FieldGuideSummary.php?GenusName=Hydrophis&SpeciesName=spiralis&pda=&sps=",40],"hydrophis-platurus":["113","Black above and yellow below","Offshore surface currents","This oceanic snake can spend its entire life offshore. Young and adults drift along converging currents where small fish gather beneath floating debris.","LC","https://www.sealifebase.org/FieldGuide/FieldGuideSummary.php?GenusName=Hydrophis&SpeciesName=platurus&pda=&sps=",41],"tursiops-aduncus":["Adults roughly 2–3 m long","Grey with a pale, often spotted belly","Shallow bays, reefs and seagrass margins","Calves swim beside their mothers, learning how to locate prey and coordinate with other dolphins. Belly spotting often increases with age.","NT","https://ead.gov.ae/Discover-Our-Biodiversity/Mammals/Indo-pacific-Bottlenose-Dolphin",42],"sousa-plumbea":["Adults roughly 2–2.8 m long","Grey with a paler underside","Very shallow coastal waters and tidal channels","Calves remain near their mothers while learning the routes between shallow feeding grounds. Dependence on the coastal strip brings families close to vessels and fishing gear.","EN","https://uk.whales.org/whales-dolphins/species-guide/indian-ocean-humpback-dolphin/",43],"platygyra-daedalea":["Massive or flattened colony","Brown ridges with contrasting valleys","Shallow reef surfaces","Adjacent polyps share winding valleys. As the colony grows, the developing walls create its characteristic maze.","?","https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/platygyra-daedalea/",44],"porites-lobata":["Large lobed colony","Brown, grey or olive","Reef flats and exposed slopes","Successive layers of skeleton build rounded lobes. Growth bands can preserve a record of past environmental conditions.","?","https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-lobata/",45],"porites-harrisoni":["Upright columns on a common base","Pale brown to cream","Shallow sheltered reef habitat","New polyps expand the base and thicken columns. Spaces between columns create shelter for small reef animals.","?","https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-harrisoni/",46],"porites-lutea":["Rounded mound or broad dome","Yellow-brown to cream","Lagoon reefs and sheltered margins","Repeated budding builds a dome of closely spaced skeletal cups. Only the outer living tissue contains active polyps.","?","https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/porites-lutea/",47],"halophila-ovalis":["Leaf blades about 1–4 cm long","Bright green","Shallow sand and mud","Pairs of oval leaves emerge at intervals along creeping stems. Fast lateral growth helps the plant recolonise disturbed sediment.","LC","https://www.seagrasswatch.org/wp-content/uploads/Methods/fieldguide/PDF/SW_Field_bklt_coastal.pdf#page=5",48],"halodule-uninervis":["Plant height up to about 25 cm","Green","Tidal sand flats and shallow meadows","Narrow blades sprout from underground runners. New shoots can rapidly fill gaps in mixed seagrass meadows.","LC","https://portals.iucn.org/library/sites/library/files/documents/2011-057-2nd%20ed.pdf#page=31",49],"halophila-stipulacea":["Plant height up to about 25 cm","Olive green","Sheltered sandy and muddy bottoms","Horizontal stems spread through sediment. Paired leaves and their protective sheaths develop at successive nodes, extending the meadow.","LC","https://iucn-medmis.org/en/species/halophila-stipulacea",50]};
function extendedGuide(a,section){
 const [size,colour,habitat,note,status,url,i]=fieldRecords[a.id];
 const fish=i<24,ray=[24,25,28,29].includes(i),turtle=i>=32&&i<36,snake=i>=36&&i<42,dolphin=i===42||i===43,coral=i>=44&&i<48,plant=i>=48;
 const groups={LC:"Least Concern",NT:"Near Threatened",CR:"Critically Endangered",EN:"Endangered",VU:"Vulnerable"};
 const age={1:13,3:28,4:22,5:22,10:8,11:9,13:14,14:19,16:12,17:23,20:36,21:19,23:18,26:35,27:34}[i];
 const measure=/^\d/.test(size)?"Reported up to "+parseFloat(size)+" cm "+({D:"across the disc",F:"to the fork of the tail",S:"excluding the tail fin"}[size.slice(-1)]||"total length"):size;
 const motion=plant?"Rooted in sediment. Shoots spread along horizontal stems.":coral?"Attached colony. Larvae disperse before settlement.":ray?"Waves along broad pectoral fins":turtle?"Front flippers generate thrust and rear flippers steer.":snake?"Body undulations and a flattened paddle tail":dolphin?"Vertical strokes of horizontal tail flukes":i===20?"Pectoral fins provide fine control around reefs.":"Side-to-side tail strokes with fins for steering";
 const cycle=plant?"Flowers develop underwater. Pollination can produce seeds that establish new plants. Vegetative growth also extends existing patches.":coral?"After fertilisation, larvae disperse in the water. A settled larva forms a polyp that lays down skeleton and buds new polyps.":turtle?"Females bury eggs on sandy beaches. Hatchlings enter the sea, where they grow for years before reaching reproductive maturity.":snake?"Females give birth to live young at sea. Newborns swim, surface to breathe and find their own food.":dolphin?"A female usually bears one calf. Nursing and prolonged maternal care help the calf develop hunting and social skills.":fish?(i===8?"":i===6?"After hatching, larvae drift before settling in vegetated shallows.":"Eggs hatch into larvae that feed and grow in the water column before developing into juveniles."):ray||i===31?"Embryos develop inside the mother. Pups are born swimming and receive no extended parental care.":"Embryos develop inside the mother with a placental connection. The pups are born alive and hunt independently.";
 const foods={0:"Crustaceans|Small fish",2:"Crabs|Molluscs",3:"Shellfish|Small fish",4:"Schooling fish|Squid",5:"Fish|Crustaceans",6:"Algae|Seagrass",7:"Molluscs|Crustaceans",8:"Fish|Crustaceans",9:"Zooplankton|Small fish",10:"Small fish|Crustaceans",14:"Crustaceans|Molluscs",15:"Fish|Crustaceans",16:"Small fish|Invertebrates",17:"Fish|Crustaceans",18:"Algae|Organic detritus",20:"Sponges|Other attached invertebrates",21:"Shellfish|Crustaceans",23:"Fish|Squid",24:"Molluscs|Crustaceans",26:"Fish and squid|Rays",27:"Fish|Crustaceans",28:"Crabs|Shrimp",29:"Bottom invertebrates|Fish",30:"Fish|Cephalopods",31:"Crabs and molluscs|Fish",32:"Seagrass in many adult populations|Algae and some animal prey",33:"Crabs|Molluscs",34:"Crustaceans|Other invertebrates",35:"Jellyfish|Other gelatinous prey",37:"Eels|Other elongated fish",42:"Fish|Squid",43:"Fish|Cephalopods"};
 const [food,other]=(foods[i]||a.diet).split("|");
 const grazing=i===6||i===32;
 const role=grazing?"Grazing changes the structure of underwater vegetation.":i===18?"Recycles organic matter in coastal food webs.":i===9?"Transfers energy from plankton to larger predators.":i===35?"Consumes gelatinous zooplankton.":i===20?"Grazes on attached reef animals.":snake||dolphin||[4,5,10,15,16,17,23,26,27,30].includes(i)?"Helps regulate prey populations as a mobile predator.":"Transfers energy from seabed prey to other parts of the food web.";
 const risk=plant?"Suspended sediment reduces light reaching leaves.":coral?"Prolonged heat can disrupt the partnership between polyps and their algae.":dolphin?"Slow reproduction limits recovery following adult losses.":turtle?"Late maturity leaves a long gap between hatching and first nesting.":snake?"Entanglement can prevent surfacing for air.":!fish?"Live-bearing populations can recover slowly from sustained fishing losses.":i===5?"Removing large males can alter the sex balance of breeding groups.":i===8?"Catching a brooding male can also remove its developing young.":i===4||i===23?"Mobile predators encounter fishing gear across a wide area.":"Habitat quality determines how much shelter and food are available to juveniles.";
 const range=[23,26,27,32,33,35].includes(i)?"Widespread across multiple oceans":i===34?"Tropical Atlantic, Indian and Pacific oceans":i===41?"Tropical Indian and Pacific oceans":i===43?"Western Indian Ocean and adjacent coastal seas":i===31?"Western Indian Ocean. Older records elsewhere require review.":i===50?"Red Sea and western Indian Ocean region, introduced elsewhere":i===38?"Northwestern Indian Ocean and Arabian Gulf":i===46?"Arabian region, including Gulf reefs":i===13||i===19||i===20||i===21||i===22?"Western Indian Ocean region, including UAE waters":"Indo-Pacific region, including UAE waters";
 const loc=coral?"UAE reef survey. No single emirate assigned.":"Abu Dhabi";
 const sea=coral?"UAE waters. See survey sites.":"Arabian Gulf";
 const ref=i<32?"FishBase":turtle?"NOAA Fisheries":snake?"Sea snake reference":dolphin?"Dolphin reference":coral?"Corals of the World":"Seagrass reference";
 return section("Habitat & range",{"Habitat type":habitat,Range:range,"UAE context":a.local},true)+
 section("Where in the UAE",{Country:"United Arab Emirates",Emirate:loc,Sea:sea,"Record type":coral?"Regional reef study":plant?"Mapped habitat layer":dolphin?"EAD species profile":"Historical biodiversity inventory","Viewing note":"Regional records cannot confirm current presence at a particular site."})+
 section("Characteristics",{Colour:colour,Identification:a.about,[coral?"Colony form":plant?"Plant size":"Body size"]:measure,[plant?"Growth":"Movement"]:motion,Respiration:plant?"Gas exchange through submerged tissues":coral?"Diffusion through polyp tissues":i<32?"Gills extract oxygen from water.":"Lungs. Must surface for air.","Temperature preference":i===35?"Warm nesting regions and feeding grounds extending into cold waters":"Warm marine waters. Local thermal limits are unverified."})+
 section(plant?"Nutrition & ecosystem role":"Food & ecosystem role",plant?{"Energy source":"Sunlight drives photosynthesis.","Nutrients":"Roots and leaves absorb dissolved nutrients.","Ecological role":"Primary producer. Meadows stabilise sediment and provide shelter and grazing habitat."}:coral?{"Energy source":"Sugars supplied by symbiotic algae","Captured food":"Plankton trapped by polyp tentacles","Ecological role":"Reef builder. The limestone skeleton provides habitat for other organisms."}:{Diet:grazing?"Herbivorous grazer as an adult":i===18?"Algae and detritus feeder":"Carnivore","Main food":food,...(other?{"Other food":other}:{}),"Ecological role":role})+
 section("Life cycle & lifespan",{"Life cycle":cycle+" "+note,"In the wild":age?"Reported age up to "+age+" years.":coral?"A colony can persist through many generations of polyps.":plant?"Individual leaves turn over while the meadow persists.":turtle?["Estimated at 70 years or more.","Often estimated at 70–80 years or more.","Estimated 30–50 years.","Estimated at 50 years or more."][i-32]:"No reliable estimate in the selected sources.",...(!plant&&!coral?{"In captivity":"No verified lifespan in the selected sources."}:{})})+
 section("Conservation",{"Global assessment":groups[status]?groups[status]+" ("+status+"). Regional populations may differ.":"Category unconfirmed in this guide. Consult the Red List.","Group pressures":a.threats,Vulnerability:risk})+
 '<div class="links">'+(a.refs.some(r=>r[1].toLowerCase()===url.toLowerCase())?"":link([ref,url]))+link(["IUCN Red List","https://www.iucnredlist.org/search?query="+encodeURIComponent(a.scientific)+"&searchType=species"])+(i===32?link(["IUCN 2025 update","https://iucn.org/press-release/202510/arctic-seals-threatened-climate-change-birds-decline-globally-iucn-red-list"]):"")+'</div>';
}
function fullGuide(a){
 const section=(title,fields,open=false)=>'<details style="border-top:1px solid var(--line);padding:12px 0" '+(open?'open':'')+'><summary style="cursor:pointer;color:var(--mint);font-size:1.12rem">'+title+'</summary><dl class="facts" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))">'+Object.entries(fields).map(([k,v])=>'<div style="grid-column:'+(v.length>120?'1/-1':'auto')+'"><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+'</dl></details>';
 if(fieldRecords[a.id])return extendedGuide(a,section);
 const [range,emirate,place,sea,color,pattern,size,swim,breath,temp,diet,primary,secondary,role,age,cycle,risk,source,url]=naturalHistory[a.id];
 return section("Habitat & range",{"Habitat type":a.habitat,Range:range,"UAE context":a.local},true)+
 section("Where in the UAE", {Country:"United Arab Emirates",Emirate:emirate,"Site or evidence":place,Sea:sea,"Viewing note":"Records do not guarantee sightings. Check access restrictions before visiting protected areas."})+
 section("Characteristics",{Colour:color,"Identification":pattern,"Body size":size,Movement:swim,Respiration:breath,"Water temperature":temp})+
 section("Food & ecosystem role",{Diet:diet,"Primary food":primary,"Other food":secondary,"Ecological role":role})+
 section("Life cycle & lifespan",{"In the wild":age,"In captivity":"No verified estimate in the sources used.","Life cycle":cycle})+
 section("Conservation",{"Global status":conservation[a.status]+" ("+a.status+")","Key threats":a.threats,"Vulnerability":risk})+
 '<div class="links">'+link([source,url])+'</div>';
}

function showProfile(index, trigger) {
  selectedSpecies = index;
  const animal = species[index];
  profileContent.innerHTML = `
    <div class="profile-art">${art(animal)}</div>
    <h2 id="profile-title">${animal.name}</h2>
    <p class="profile-subtitle"><i class="scientific">${animal.scientific}</i>${badge(animal)}</p>
    <p>${animal.about}</p>
    ${fullGuide(animal)}
<p class="art-note">AI-generated illustration · For visual reference only</p><div id="photo-info"></div>${animal.position?"":'<div class="reference-photo" data-photo="'+animal.id+'"></div>'}
<div class="links guide-links">${link(["UAE records on GBIF","https://www.gbif.org/occurrence/search?country=AE&q="+encodeURIComponent(animal.scientific)])}
${link(["Check IUCN assessment","https://www.iucnredlist.org/search?query="+encodeURIComponent(animal.scientific)+"&searchType=species"])}</div>
    <div class="links" aria-label="Profile sources">${animal.refs.map(link).join("")}</div>`;
  if(!animal.position)requestPhoto(animal);
  profile.scrollTop = 0;
  if (!profile.open) {
    profileTrigger = trigger;
    profile.showModal();
    profileClose.focus();
  } else {
    const heading = document.querySelector("#profile-title");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
}

function renderCards(group=chosenGroup,keep=false){
  chosenGroup=group;
  if(!keep)shown=12;
  const words=lookup.value.toLowerCase().trim().split(/\s+/);
  matches=species.filter(animal=>{
    const names=[animal.name,animal.scientific,animal.about,animal.group,animal.zone].join(" ").toLowerCase();
    return (group===allGroup||animal.group===group)&&(!zone.value||animal.zone===zone.value)&&words.every(word=>names.includes(word));
  });
  if(order.value!=="default")matches.sort((a,b)=>a[order.value].localeCompare(b[order.value]));
  const page=matches.slice(0,shown);
  cards.innerHTML=page.map(animal=>`<li><button class="card" type="button" data-species="${species.indexOf(animal)}" aria-haspopup="dialog">
    <span class="card-art">${art(animal)}</span><span class="card-name">${animal.name}</span>
    <i class="scientific">${animal.scientific}</i>${badge(animal)}</button></li>`).join("");
  results.textContent=matches.length?("Showing "+page.length+" of "+matches.length+" matches · "+species.length+" UAE species"):"No matches. Try another name or reset your filters.";
  more.hidden=page.length===matches.length;
  for(const button of filters.querySelectorAll("button"))button.setAttribute("aria-pressed",String(button.dataset.group===group));

}
for(const habitat of new Set(species.map(animal=>animal.zone)))zone.add(new Option(habitat,habitat));
lookup.oninput=zone.onchange=order.onchange=()=>renderCards();
more.onclick=()=>{shown+=12;renderCards(chosenGroup,true)};
document.querySelector("#reset-guide").onclick=()=>{
  lookup.value=zone.value="";
  order.value="default";
  renderCards(allGroup);
};
function stepSpecies(direction){
  const list=sceneAnimals.contains(profileTrigger)?species.filter(item=>item.position):matches;
  const index=list.indexOf(species[selectedSpecies]);
  showProfile(species.indexOf(list[(index+direction+list.length)%list.length]));
}
for (const [index, animal] of species.filter(item=>item.position).entries()) {
  const [x, y, width, mobileX, mobileY, mobileWidth] = animal.position;
  sceneAnimals.insertAdjacentHTML("beforeend", `
    <button class="swimmer" type="button" data-species="${index}" aria-haspopup="dialog"
      style="--x:${x}%;--y:${y}%;--w:${width}%;--mx:${mobileX}%;--my:${mobileY}%;--mw:${mobileWidth}%;--period:${3.8 + index * .6}s;--delay:${-index * .7}s">
      <span class="swim-body">${art(animal)}<span class="swimmer-label">${animal.name}</span></span>
    </button>`);
}

const groups = [allGroup,...new Set(species.map(item=>item.group))];
filters.innerHTML = groups.map(group => `<button class="filter" type="button" data-group="${group}">${group}</button>`).join("");
filters.addEventListener("click", event => {
  const button = event.target.closest("[data-group]");
  if (button) renderCards(button.dataset.group);
});
renderCards("All species");

for (const container of [sceneAnimals, cards]) {
  container.addEventListener("click", event => {
    const trigger = event.target.closest("[data-species]");
    if (trigger) showProfile(Number(trigger.dataset.species), trigger);
  });
}
profileClose.addEventListener("click", () => profile.close());
profile.addEventListener("close", () => profileTrigger?.focus());
profile.addEventListener("click", event => {
  if (event.target !== profile) return;
  const box = profile.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) profile.close();
});
document.querySelector("#previous").addEventListener("click", () => stepSpecies(-1));
document.querySelector("#next").addEventListener("click", () => stepSpecies(1));

function updateMotion() {
  const paused = motionOverride ?? reduceMotion.matches;
  scene.classList.toggle("paused", paused);
  scene.classList.toggle("motion-opt-in", reduceMotion.matches && !paused);
  motion.textContent = paused ? "Play motion" : "Pause motion";
  motion.setAttribute("aria-pressed", String(paused));
}
motion.addEventListener("click", () => {
  motionOverride = !scene.classList.contains("paused");
  updateMotion();
});
reduceMotion.addEventListener("change", updateMotion);
updateMotion();

function renderLayer(id) {
  const layer = habitats.find(item => item.id === id);
  const endpoint = `${arcgisService}/${id}`;
  const viewer = `https://www.arcgis.com/home/webmap/viewer.html?url=${encodeURIComponent(endpoint)}`;
  const layerLinks = [["Open in ArcGIS", viewer], ["Layer metadata", endpoint]];
  if ([141, 142, 140, 123].includes(id)) {
    layerLinks.push(["Original catalog entry", `https://sdi.gov.abudhabi/sdi/search-details.html?id=${id}`]);
  }
  const imageUrl = new URL(arcgisService + "/export");
  imageUrl.search = new URLSearchParams({
    bbox: "51.4,23.7,55.1,25.3", bboxSR: "4326", imageSR: "3857", size: "880,470",
    layers: `show:${id}`, transparent: "true", format: "png32", f: "image"
  });
  layerInfo.innerHTML = `
    <span class="badge">SDI layer ${id} · Polygon</span>
    <h3>${layer.name}</h3>
    <p>${layer.notes}</p>
    <p class="muted">Habitat field <code>${layer.field}</code> · JSON, GeoJSON and PBF</p>
    <div class="links">${layerLinks.map(link).join("")}</div>
    <details class="layer-preview"><summary>Load live layer preview</summary><div class="layer-preview-content"></div></details>`;
  for (const option of layerOptions.querySelectorAll("button")) {
    option.setAttribute("aria-pressed", String(Number(option.dataset.layer) === id));
  }
  const preview = layerInfo.querySelector(".layer-preview");
  const content = preview.querySelector(".layer-preview-content");
  preview.addEventListener("toggle", () => {
    if (!preview.open || content.hasChildNodes()) return;
    content.textContent = "Loading the layer from Abu Dhabi SDI…";
    const image = new Image();
    image.alt = `${layer.name} polygon footprint across Abu Dhabi’s coastal waters`;
    image.width = 880;
    image.height = 470;
    const unavailable = () => { content.textContent = "The live layer is unavailable here. Open the ArcGIS viewer or check the layer metadata."; };
    const timeout = setTimeout(unavailable, 12000);
    image.addEventListener("load", () => {
      clearTimeout(timeout);
      const caption = document.createElement("span");
      caption.textContent = "Abu Dhabi coastal extent · Habitat polygons · Source: Abu Dhabi SDI";
      content.replaceChildren(image, caption);
    }, { once: true });
    image.addEventListener("error", () => {
      clearTimeout(timeout);
      unavailable();
    }, { once: true });
    image.src = imageUrl.href;
  });
}

layerOptions.innerHTML = habitats.map(layer => `<button class="layer-option" type="button" data-layer="${layer.id}">${layer.name}</button>`).join("");
layerOptions.addEventListener("click", event => {
  const button = event.target.closest("[data-layer]");
  if (button) renderLayer(Number(button.dataset.layer));
});
renderLayer(habitats[0].id);
document.querySelector("#source-list").innerHTML = sources.map(([label, url, notes]) =>
  `<li>${link([label, url])}<span> · ${notes}</span></li>`).join("");
