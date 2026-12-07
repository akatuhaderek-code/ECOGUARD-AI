import { EnvironmentalReport } from "../types";

export const DEMO_REPORTS: EnvironmentalReport[] = [
  {
    id: "demo-mabira-lantana-01",
    location: "Mabira Forest Edge, Buikwe",
    location_details: {
      region: "Central Region",
      district: "Buikwe District",
      subcounty: "Najjembe Sub-county",
    },
    description:
      "Dense prickly shrubs with small orange and pink flower clusters have grown over a 200-meter strip along the Najjembe boundary footpath, smothering young trees.",
    createdAt: "2026-12-06T08:15:00.000Z",
    isDemo: true,
    subject: "Suspected Lantana camara invasion at forest boundary",
    what_i_see:
      "Thick, woody shrubs with clusters of orange-pink flowers forming a wall along the forest margin and blocking sunlight from reaching ground-level tree seedlings.",
    possible_threats: [
      "Lantana camara invasive shrub spread",
      "Suppression of native forest regeneration",
      "Increased dry-season bushfire fuel",
    ],
    pattern_analysis:
      "Linear edge invasion pattern: Lantana forms a continuous 200m wall along sun-exposed footpath margins near Mabira, matching early disturbance patterns where clearing opens the canopy.",
    confidence: "HIGH",
    priority: "HIGH",
    reporting_authority: "NEMA",
    authority_reason:
      "Invasive weed spread and forest-edge degradation fall under environmental management (NEMA & NFA).",
    why_it_matters:
      "Lantana spreads fast along sunny forest edges in Uganda. It chokes out young indigenous trees, reduces grazing grass for livestock, and is toxic if hungry goats or cattle eat the leaves.",
    recommended_action:
      "Alert the Najjembe forest patrol and NEMA/NFA boundary committee to verify the patch size and organize safe uprooting before seeds ripen.",
    interim_remedies:
      "Keep goats and cattle away from the flowering Lantana bushes so they do not eat toxic leaves, mark the boundary patch with sticks or cloth, and avoid slashing without uprooting roots (slashing alone makes it regrow thicker).",
    local_language: "Luganda",
    local_language_summary:
      "Ekibira ky'e Mabira ku lubalama kirabika kikwatiddwa omuddo omubi ogwa Lantana oguzibira emiti emito okukula. Mutegeeze abakuumi b'ekibira ne NEMA bakebere era bategeke okugusiguulira amangu.",
  },
  {
    id: "demo-lutembe-birds-02",
    location: "Lutembe Bay Wetland, Wakiso",
    location_details: {
      region: "Central Region",
      district: "Wakiso District",
      subcounty: "Katabi Town Council",
    },
    description:
      "Six cormorants and two white egrets near the papyrus landing site look weak, sitting on low mudbanks unable to fly away even when fishermen walk close.",
    createdAt: "2026-12-06T06:40:00.000Z",
    isDemo: true,
    subject: "Sick and lethargic waterbirds near wetland edge",
    what_i_see:
      "Multiple waterbirds gathered on shallow mudbanks showing unusual weakness, drooping wings, and lack of normal flight response when people approach.",
    possible_threats: [
      "Suspected avian illness or botulism",
      "Possible agricultural or industrial toxin exposure",
      "Risk to shared wetland fish and poultry",
    ],
    pattern_analysis:
      "Multi-species cluster: seeing two different waterbird species (cormorants and egrets) showing weakness in the same shallow bay points toward a localized water or food-chain issue rather than an isolated injury.",
    confidence: "MEDIUM",
    priority: "HIGH",
    reporting_authority: "UWA",
    authority_reason:
      "Sick or dying wild birds are a wildlife health issue that must be reported immediately to Uganda Wildlife Authority (UWA) and the District Veterinary Officer.",
    why_it_matters:
      "Lutembe Bay hosts thousands of resident and migratory birds and supports local fishing families. Sick waterbirds can be an early sign of polluted water or disease that may spread to domestic ducks and chickens.",
    recommended_action:
      "Report the exact landing site immediately to the Uganda Wildlife Authority (UWA) ranger post and Wakiso District Veterinary Officer for rapid sample checks.",
    interim_remedies:
      "Do NOT touch, pick up, or feed the sick birds bare-handed. Keep children, dogs, and domestic ducks/chickens far away from the mudbanks so illness cannot spread. Keep noise low so weak birds are not stressed or chased into deep water, and mark the spot from a safe distance until UWA arrives.",
    local_language: "Luganda",
    local_language_summary:
      "Ebinyonyi by'omumazzi mu lutobazzi lw'e Lutembe birabika birwadde era tebisobola kubuuka. Temubikwatako, mukuume enkoko n'embwa ewala, era muloppe mangu eri abakuumi ba UWA oba omusawo w'ebisolo e Wakiso.",
  },
  {
    id: "demo-rwizi-stream-03",
    location: "River Rwizi Catchment, Mbarara",
    location_details: {
      region: "Western Region",
      district: "Mbarara City / District",
      subcounty: "Katete Ward (Nyamitanga Division)",
    },
    description:
      "Feeder stream near Katete has turned cloudy grey with white foam collecting by the stones and a sharp chemical smell since yesterday evening.",
    createdAt: "2026-12-05T17:20:00.000Z",
    isDemo: true,
    subject: "Suspected polluted stream discharge with foam and odor",
    what_i_see:
      "Discolored greyish water carrying surface foam and a noticeable chemical smell in a tributary flowing toward River Rwizi.",
    possible_threats: [
      "Untreated wastewater or detergent runoff",
      "Small-scale workshop or wash-bay effluent",
      "Aquatic life stress and unsafe water downstream",
    ],
    pattern_analysis:
      "Point-source plume pattern: sudden grey turbidity and persistent foam downstream of urban workshops indicate a recent discharge event feeding directly into the River Rwizi network.",
    confidence: "MEDIUM",
    priority: "HIGH",
    reporting_authority: "NEMA",
    authority_reason:
      "Stream pollution, chemical foam, and wastewater discharge are environmental violations overseen by NEMA.",
    why_it_matters:
      "Many households, cattle keepers, and vegetable growers depend on River Rwizi water downstream. Sudden foam and odor suggest contamination that needs quick field testing before people or animals drink it.",
    recommended_action:
      "Report immediately to the Mbarara City Environment Officer and NEMA regional team to trace and test upstream discharge.",
    interim_remedies:
      "Stop fetching drinking or cooking water from this stream right away, fence or herd cattle away from the foamy water, warn downstream neighbors by word of mouth, and keep a closed clean bottle sample from the bank (using gloves or a stick, not bare hands) if safe for NEMA inspectors.",
    local_language: "Luganda",
    local_language_summary:
      "Akagga akayiwa mu mugga Rwizi kalabika kafunye obucaafu obulimu ebyovu n'ekivundu ky'eddagala. Abantu baleme okusena amazzi gano okufumba oba okunywa ente okutuusa abakugu ba NEMA lwe banaakebera.",
  },
  {
    id: "demo-mabira-encroachment-04",
    location: "Mabira Forest Edge, Buikwe",
    location_details: {
      region: "Central Region",
      district: "Buikwe District",
      subcounty: "Najjembe Sub-county (Kigayaza)",
    },
    description:
      "Heard chainsaws early morning inside the buffer strip behind Kigayaza; found two felled medium trees and stacked wood covered with fresh earth.",
    createdAt: "2026-12-05T11:05:00.000Z",
    isDemo: true,
    subject: "Suspected illegal tree felling and charcoal kiln",
    what_i_see:
      "Freshly cut stumps, stacked logs, and an earthen mound consistent with charcoal burning just inside the forest reserve boundary.",
    possible_threats: [
      "Forest encroachment and illegal logging",
      "Active charcoal burning inside reserve buffer",
      "Wildfire risk from unattended kiln",
    ],
    pattern_analysis:
      "Compounding canopy-loss pattern: fresh felling inside the Mabira buffer often precedes invasive Lantana takeover and increases pressure along adjacent community paths.",
    confidence: "HIGH",
    priority: "HIGH",
    reporting_authority: "NEMA",
    authority_reason:
      "Illegal deforestation and charcoal burning inside a protected buffer are environmental offenses handled by NEMA and NFA.",
    why_it_matters:
      "Clearing buffer trees opens the forest to invasive weeds, dries local springs, and increases fire risk during dry spells.",
    recommended_action:
      "Share landmarks or GPS details with NEMA, the National Forestry Authority (NFA) beat ranger, and LC1 chairperson.",
    interim_remedies:
      "Do NOT confront illegal loggers or approach smoldering kilns alone. Note the path landmark and direction of smoke from a safe distance, take photos only if unseen and safe, and stay clear until NFA/NEMA rangers arrive.",
    local_language: "Luganda",
    local_language_summary:
      "Waliwo obubonero bw'okusala emiti n'okwokya amanda mu kkomera ly'ekibira e Mabira. Mutegeeze abaserikale ba NEMA ne NFA ne ssentebe wa LC1 bakebere ekifo kino mu bwangu.",
  },
  {
    id: "demo-lutembe-hyacinth-05",
    location: "Lutembe Bay Wetland, Wakiso",
    location_details: {
      region: "Central Region",
      district: "Wakiso District",
      subcounty: "Katabi Town Council",
    },
    description:
      "Floating green plants with swollen leaf stalks and purple flowers are blocking half the canoe channel after strong lake winds.",
    createdAt: "2026-12-04T15:30:00.000Z",
    isDemo: true,
    subject: "Expanding water hyacinth mat in canoe channel",
    what_i_see:
      "Dense floating mats of bulbous-stalked aquatic plants with lilac-purple spikes crowding the open water passage and papyrus edge.",
    possible_threats: [
      "Water hyacinth (Eichhornia crassipes) bloom",
      "Blocked fishing access and oxygen depletion",
      "Mosquito and snail breeding habitat",
    ],
    pattern_analysis:
      "Wind-driven mat accumulation: floating mats pushed into the Lutembe canoe channel reflect rapid bay growth and can trap stagnant water near the same shore used by waterbirds.",
    confidence: "HIGH",
    priority: "HIGH",
    reporting_authority: "BOTH",
    authority_reason:
      "Water hyacinth mats degrade the wetland environment (NEMA) and choke shallow breeding grounds used by wetland birds and aquatic wildlife (UWA).",
    why_it_matters:
      "Water hyacinth doubles rapidly in nutrient-rich bays on Lake Victoria. Heavy mats trap boats, reduce oxygen for tilapia and Nile perch, and harbor bilharzia snails.",
    recommended_action:
      "Alert NEMA wetland officers, UWA wetland monitors, and the local Beach Management Unit (BMU) to inspect the blocked channel.",
    interim_remedies:
      "Keep fishing canoes from forcing through thick mats where boats can get trapped, avoid wading barefoot in stagnant hyacinth-choked water (bilharzia risk), and mark the landing channel edge until BMU and NEMA organize safe clearing.",
    local_language: "Luganda",
    local_language_summary:
      "Ekiddo ky'omumazzi ekya water hyacinth kizibikidde ekkubo ly'amaato ku mwalo gw'e Lutembe. Mutegeeze NEMA, UWA n'abakulembeze b'obuvubi okulaba bwe kikendeezebwa.",
  },
  {
    id: "demo-rwizi-mimosa-06",
    location: "River Rwizi Catchment, Mbarara",
    location_details: {
      region: "Western Region",
      district: "Mbarara District",
      subcounty: "Rwanyamahembe / River Rwizi Basin",
    },
    description:
      "Spiny tall bushes whose leaves fold when touched are spreading fast across the muddy wetland pasture where cattle drink.",
    createdAt: "2026-12-04T09:50:00.000Z",
    isDemo: true,
    subject: "Suspected Mimosa pigra thicket in floodplain",
    what_i_see:
      "Thorny, multi-stemmed wetland shrubs with touch-sensitive feathery leaves forming dense thickets across seasonal grazing land.",
    possible_threats: [
      "Mimosa pigra (giant sensitive plant) invasion",
      "Loss of dry-season pasture and water access",
      "Thorny barrier for livestock and wildlife",
    ],
    pattern_analysis:
      "Floodplain corridor spread: Mimosa pigra seeds travel along muddy seasonal streams in the River Rwizi basin, expanding from disturbed watering points across grazing flats.",
    confidence: "HIGH",
    priority: "MEDIUM",
    reporting_authority: "NEMA",
    authority_reason:
      "Invasive wetland shrubs threatening river floodplains fall under NEMA wetland conservation oversight.",
    why_it_matters:
      "Mimosa pigra forms impenetrable thorny walls in Ugandan wetlands, blocking cattle and wildlife from reaching water and crowding out native reeds.",
    recommended_action:
      "Report to the Mbarara District Environment Officer (NEMA focal point) and sub-county agricultural officer before seed pods drop into floodwater.",
    interim_remedies:
      "Guide cattle along existing clear watering paths so livestock do not get cut by thorns or carry seed pods into clean pastures, and avoid cutting mature bushes during flooding when seeds wash downstream.",
    local_language: "Luganda",
    local_language_summary:
      "Omuddo omulala ogw'amaggwa ogwa Mimosa pigra gusenseera mu lutobazzi lw'ente wansi w'omugga Rwizi. Abakugu ba NEMA n'ebyobulimi bakebere ekifo kino nga ensigo tezinnaasaasaana.",
  },
  {
    id: "demo-mabira-armyworm-07",
    location: "Mabira Forest Edge, Buikwe",
    location_details: {
      region: "Central Region",
      district: "Buikwe District",
      subcounty: "Najjembe Sub-county",
    },
    description:
      "Young maize leaves in three neighboring gardens have ragged window-like holes and sawdust-like droppings inside the central whorl.",
    createdAt: "2026-12-03T16:10:00.000Z",
    isDemo: true,
    subject: "Suspected fall armyworm damage in maize",
    what_i_see:
      "Chewed leaf windows and frass residue inside young maize funnels across multiple adjacent smallholder plots.",
    possible_threats: [
      "Fall armyworm infestation",
      "Maize stalk borer damage",
      "Potential local harvest loss",
    ],
    pattern_analysis:
      "Plot-to-plot spillover: symptoms appearing simultaneously across three neighboring maize gardens indicate early regional moth egg-laying rather than a single isolated garden issue.",
    confidence: "MEDIUM",
    priority: "MEDIUM",
    reporting_authority: "LOCAL_EXTENSION",
    authority_reason:
      "Crop pests in smallholder maize gardens are handled fastest by the sub-county Agricultural Extension Officer rather than wildlife or environmental enforcement.",
    why_it_matters:
      "Fall armyworm spreads rapidly between neighboring maize gardens and can severely reduce food harvests if missed in the early larval stage.",
    recommended_action:
      "Have the Buikwe agricultural extension worker inspect the larvae inside the funnel and advise safe integrated pest control.",
    interim_remedies:
      "Walk through gardens early morning to hand-crush visible caterpillars or apply dry fine sand/wood ash into the central maize whorl on small plots while waiting for the agricultural officer.",
    local_language: "Luganda",
    local_language_summary:
      "Kasooli mu nnimiro eziri ku nsalo y'ekibira alabika alumbiddwa obuwuka obw'ekika kya fall armyworm. Omulimi omukugu e Buikwe akebera obuwuka obwo n'okuwa amagezi ku kukuuma ebirime.",
  },
  {
    id: "demo-rwizi-healthy-08",
    location: "River Rwizi Catchment, Mbarara",
    location_details: {
      region: "Western Region",
      district: "Mbarara District",
      subcounty: "Biharwe / Kakoba Catchment",
    },
    description:
      "Community terraced banana and finger-millet fields above the valley have thick Napier grass strips catching rainwater; zero gullies after heavy rain.",
    createdAt: "2026-12-03T10:25:00.000Z",
    isDemo: true,
    subject: "Healthy terraced fields with erosion control",
    what_i_see:
      "Well-kept banana and millet plots reinforced with contour bunds and dense Napier grass strips showing clear rainwater retention and minimal soil wash.",
    possible_threats: ["No active environmental threat observed"],
    pattern_analysis:
      "Positive watershed buffer: continuous grass bunds above River Rwizi show effective sediment control, contrasting sharply with degraded stream banks downstream.",
    confidence: "HIGH",
    priority: "LOW",
    reporting_authority: "NEMA",
    authority_reason:
      "Healthy watershed soil protection can be shared as a positive baseline with NEMA catchment committees.",
    why_it_matters:
      "Healthy soil-conservation strips keep fertile topsoil on farms and stop mud and fertilizer from washing down into River Rwizi.",
    recommended_action:
      "Record as a positive watershed benchmark and share this terrace maintenance example during village conservation meetings.",
    interim_remedies:
      "Keep Napier grass bunds trimmed before they grow woody and clear small silt traps after heavy rain so terraces stay strong.",
    local_language: "Luganda",
    local_language_summary:
      "Ennimiro z'amatooke n'obulo waggulu w'omugga Rwizi ziri mu mbeera nnungi olw'ensalosalo n'omuddo ogukwata ettaka. Kino kikuumira omugga obuyonjo.",
  },
  {
    id: "demo-mabira-healthy-09",
    location: "Mabira Forest Edge, Buikwe",
    location_details: {
      region: "Central Region",
      district: "Buikwe District",
      subcounty: "Najjembe Sub-county",
    },
    description:
      "Young Musizi and fig saplings planted two rains ago along the community boundary are waist-high, green, and shaded by intact canopy.",
    createdAt: "2026-12-02T14:00:00.000Z",
    isDemo: true,
    subject: "Healthy native tree regeneration along boundary",
    what_i_see:
      "Vigorous native saplings with clean foliage and zero signs of trampling, cutting, or invasive vine smothering.",
    possible_threats: ["No active environmental threat observed"],
    pattern_analysis:
      "Healthy canopy recovery: intact shaded saplings along this Mabira stretch show how closed canopy naturally suppresses invasive Lantana compared with disturbed paths nearby.",
    confidence: "HIGH",
    priority: "LOW",
    reporting_authority: "NEMA",
    authority_reason:
      "Forest buffer regeneration monitoring supports NFA and NEMA environmental tracking.",
    why_it_matters:
      "Monitoring healthy recovery zones confirms where community boundary planting is succeeding and helps track forest resilience.",
    recommended_action:
      "Continue routine quarterly patrol checks and note tree survival rates in the community logbook.",
    interim_remedies:
      "Keep livestock out of young sapling rows and clear only climbing vines around seedlings by hand without disturbing native cover.",
    local_language: "Luganda",
    local_language_summary:
      "Emiti emito egyasimbibwa ku nsalo y'ekibira e Mabira gikula bulungi era tegirina bulabe bwonna bulabiddwa. Mweyongere okugirabirira mu mbeera eyo.",
  },
  {
    id: "demo-lutembe-healthy-10",
    location: "Lutembe Bay Wetland, Wakiso",
    location_details: {
      region: "Central Region",
      district: "Wakiso District",
      subcounty: "Katabi Town Council",
    },
    description:
      "Tall green papyrus reed beds along the northern bay look dense and undisturbed, with clear shallow water and active weaver bird colonies.",
    createdAt: "2026-12-01T09:15:00.000Z",
    isDemo: true,
    subject: "Healthy intact papyrus wetland buffer",
    what_i_see:
      "Thick, upright papyrus stands filtering incoming runoff into clear shallow water alongside active nesting bird colonies.",
    possible_threats: ["No active environmental threat observed"],
    pattern_analysis:
      "Intact wetland filtration zone: dense northern papyrus beds remain clear of water hyacinth mats and serve as a healthy baseline reference for Lutembe Bay.",
    confidence: "HIGH",
    priority: "LOW",
    reporting_authority: "BOTH",
    authority_reason:
      "Healthy wetlands protect both water quality (NEMA) and bird/wildlife habitats (UWA).",
    why_it_matters:
      "Intact papyrus wetlands naturally filter silt and pollutants before water enters Lake Victoria and provide safe fish breeding nurseries.",
    recommended_action:
      "Maintain the existing no-burning, no-drainage agreement with adjacent landowners and continue periodic visual checks.",
    interim_remedies:
      "No urgent intervention needed—continue keeping cooking fires and waste dumping away from the dry papyrus edge.",
    local_language: "Luganda",
    local_language_summary:
      "Olutobazzi lw'ekikajjo ky'ennyanja e Lutembe lulabika luyonjo era lulimu obulamu obulungi. Kikulu okusigala nga tulukuuma obutasaanyizibwawo.",
  },
];
