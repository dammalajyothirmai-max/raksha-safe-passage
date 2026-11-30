import { INDIA_CITY_DIRECTORY } from "@/data/india-cities";
import type { EmergencyContact, HelpPoint, PlaceOption } from "@/lib/route-types";

export const FEATURED_PLACES: PlaceOption[] = [
  // Original 16 Vijayawada areas
  { id: "vja-machavaram", name: "Machavaram", subtitle: "Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5236, lng: 80.6479, group: "Vijayawada" },
  { id: "vja-benz-circle", name: "Benz Circle", subtitle: "Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.4995, lng: 80.6540, group: "Vijayawada" },
  { id: "vja-moghalrajpuram", name: "Moghalrajpuram", subtitle: "Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5105, lng: 80.6352, group: "Vijayawada" },
  { id: "vja-labbipet", name: "Labbipet", subtitle: "Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5034, lng: 80.6388, group: "Vijayawada" },
  { id: "vja-governorpet", name: "Governorpet", subtitle: "Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5162, lng: 80.6256, group: "Vijayawada" },
  { id: "vja-railway", name: "Vijayawada Railway Station", subtitle: "Tarapet, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5186, lng: 80.6199, group: "Vijayawada" },
  { id: "vja-pnbs", name: "Pandit Nehru Bus Station", subtitle: "Krishna Lanka, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5097, lng: 80.6177, group: "Vijayawada" },
  { id: "vja-kanaka-durga", name: "Kanaka Durga Temple", subtitle: "Indrakeeladri, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5156, lng: 80.6061, group: "Vijayawada" },
  { id: "vja-one-town", name: "One Town", subtitle: "Old City, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5191, lng: 80.6114, group: "Vijayawada" },
  { id: "vja-bhavanipuram", name: "Bhavanipuram", subtitle: "West Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5262, lng: 80.5892, group: "Vijayawada" },
  { id: "vja-gunadala", name: "Gunadala", subtitle: "Eluru Road, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5284, lng: 80.6656, group: "Vijayawada" },
  { id: "vja-patamata", name: "Patamata", subtitle: "Bandar Road, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.4945, lng: 80.6648, group: "Vijayawada" },
  { id: "vja-auto-nagar", name: "Auto Nagar", subtitle: "Industrial Estate, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.4979, lng: 80.6788, group: "Vijayawada" },
  { id: "vja-kanuru", name: "Kanuru", subtitle: "East Vijayawada, Andhra Pradesh", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.4961, lng: 80.6924, group: "Vijayawada" },
  { id: "vja-krishna-lanka", name: "Krishna Lanka", subtitle: "Riverfront, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5015, lng: 80.6305, group: "Vijayawada" },
  { id: "vja-ramavarappadu", name: "Ramavarappadu", subtitle: "NH-16 Ring, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", lat: 16.5256, lng: 80.6795, group: "Vijayawada" },

  // Greater Vijayawada & Capital Corridor
  { id: "gvja-gannavaram", name: "Vijayawada Airport (Gannavaram)", subtitle: "NH-16, Gannavaram, AP", city: "Gannavaram", state: "Andhra Pradesh", lat: 16.5304, lng: 80.7968, group: "Greater Vijayawada" },
  { id: "gvja-poranki", name: "Poranki", subtitle: "Bandar Road, Vijayawada", city: "Poranki", state: "Andhra Pradesh", lat: 16.4754, lng: 80.7131, group: "Greater Vijayawada" },
  { id: "gvja-penamaluru", name: "Penamaluru", subtitle: "Southeast Vijayawada, AP", city: "Penamaluru", state: "Andhra Pradesh", lat: 16.4697, lng: 80.7289, group: "Greater Vijayawada" },
  { id: "gvja-gollapudi", name: "Gollapudi", subtitle: "NH-65, West Vijayawada", city: "Gollapudi", state: "Andhra Pradesh", lat: 16.5441, lng: 80.5784, group: "Greater Vijayawada" },
  { id: "gvja-tadepalli", name: "Tadepalli", subtitle: "Across Prakasam Barrage, Guntur Dist", city: "Tadepalli", state: "Andhra Pradesh", lat: 16.4828, lng: 80.6066, group: "Greater Vijayawada" },
  { id: "gvja-mangalagiri", name: "Mangalagiri", subtitle: "NH-16, Guntur District, AP", city: "Mangalagiri", state: "Andhra Pradesh", lat: 16.4307, lng: 80.5681, group: "Greater Vijayawada" },
  { id: "gvja-amaravati", name: "Amaravati (Velagapudi)", subtitle: "AP Secretariat, Capital Region", city: "Amaravati", state: "Andhra Pradesh", lat: 16.5131, lng: 80.5165, group: "Greater Vijayawada" },
  { id: "gvja-guntur", name: "Guntur Bus Stand", subtitle: "Guntur, Andhra Pradesh", city: "Guntur", state: "Andhra Pradesh", lat: 16.3067, lng: 80.4365, group: "Greater Vijayawada" },

  // Major Indian Cities & Hubs
  { id: "in-hyd-hitech", name: "HITEC City", subtitle: "Hyderabad, Telangana", city: "Hyderabad", state: "Telangana", lat: 17.4435, lng: 78.3772, group: "Major Indian Cities" },
  { id: "in-hyd-secunderabad", name: "Secunderabad Junction", subtitle: "Hyderabad, Telangana", city: "Hyderabad", state: "Telangana", lat: 17.4344, lng: 78.5013, group: "Major Indian Cities" },
  { id: "in-vizag-rk", name: "RK Beach", subtitle: "Visakhapatnam, Andhra Pradesh", city: "Visakhapatnam", state: "Andhra Pradesh", lat: 17.7143, lng: 83.3236, group: "Major Indian Cities" },
  { id: "in-blr-mg", name: "MG Road", subtitle: "Bengaluru, Karnataka", city: "Bengaluru", state: "Karnataka", lat: 12.9756, lng: 77.6066, group: "Major Indian Cities" },
  { id: "in-blr-koramangala", name: "Koramangala", subtitle: "Bengaluru, Karnataka", city: "Bengaluru", state: "Karnataka", lat: 12.9352, lng: 77.6245, group: "Major Indian Cities" },
  { id: "in-chn-tnagar", name: "T. Nagar", subtitle: "Chennai, Tamil Nadu", city: "Chennai", state: "Tamil Nadu", lat: 13.0418, lng: 80.2341, group: "Major Indian Cities" },
  { id: "in-mum-bandra", name: "Bandra West", subtitle: "Mumbai, Maharashtra", city: "Mumbai", state: "Maharashtra", lat: 19.0596, lng: 72.8295, group: "Major Indian Cities" },
  { id: "in-del-cp", name: "Connaught Place", subtitle: "New Delhi, Delhi", city: "New Delhi", state: "Delhi", lat: 28.6315, lng: 77.2167, group: "Major Indian Cities" },
  { id: "in-pune-shivaji", name: "Shivajinagar", subtitle: "Pune, Maharashtra", city: "Pune", state: "Maharashtra", lat: 18.5308, lng: 73.8475, group: "Major Indian Cities" },
  { id: "in-kol-parkst", name: "Park Street", subtitle: "Kolkata, West Bengal", city: "Kolkata", state: "West Bengal", lat: 22.5519, lng: 88.3526, group: "Major Indian Cities" },
];

export const INDIA_PRESET_PLACES: PlaceOption[] = [...FEATURED_PLACES, ...INDIA_CITY_DIRECTORY];

export const DEFAULT_ORIGIN = FEATURED_PLACES[0]!; // Machavaram
export const DEFAULT_DESTINATION = FEATURED_PLACES[1]!; // Benz Circle

export const CURATED_HELP_POINTS: Omit<HelpPoint, "distanceKm">[] = [
  // Vijayawada & Capital Region real help points
  { id: "hp-vja-pcr", name: "Vijayawada Police Control Room", kind: "police", address: "MG Road, Labbipet, Vijayawada", lat: 16.5062, lng: 80.6409, openNote: "24×7 Police Control Room" },
  { id: "hp-vja-mahila", name: "Mahila Police Station", kind: "police", address: "Suryaraopet, Vijayawada", lat: 16.5129, lng: 80.6327, openNote: "24×7 Women's Police Station" },
  { id: "hp-vja-machavaram-ps", name: "Machavaram Police Station", kind: "police", address: "Eluru Rd, Machavaram", lat: 16.5228, lng: 80.6462, openNote: "24×7 Police Station" },
  { id: "hp-vja-patamata-ps", name: "Patamata Police Station", kind: "police", address: "Near Benz Circle, Patamata", lat: 16.4966, lng: 80.6594, openNote: "24×7 Police Station" },
  { id: "hp-vja-govpet-ps", name: "Governorpet Police Station", kind: "police", address: "Besant Road, Governorpet", lat: 16.5145, lng: 80.6248, openNote: "24×7 Police Station" },
  { id: "hp-vja-klanka-ps", name: "Krishna Lanka Police Station", kind: "police", address: "Near PNBS, Krishna Lanka", lat: 16.5094, lng: 80.6190, openNote: "24×7 Police Station" },
  { id: "hp-vja-tadepalli-ps", name: "Tadepalli Police Station", kind: "police", address: "NH-16 Service Rd, Tadepalli", lat: 16.4819, lng: 80.6088, openNote: "24×7 Police Station" },
  { id: "hp-vja-gannavaram-ps", name: "Gannavaram Police Station", kind: "police", address: "NH-16, Gannavaram", lat: 16.5407, lng: 80.8041, openNote: "24×7 Police Station" },
  { id: "hp-vja-ramesh", name: "Ramesh Hospitals", kind: "hospital", address: "ITI College Rd, Ring Road, Vijayawada", lat: 16.5056, lng: 80.6562, openNote: "24×7 Emergency & Trauma" },
  { id: "hp-vja-andhra", name: "Andhra Hospitals", kind: "hospital", address: "CVR Complex, Governorpet, Vijayawada", lat: 16.5125, lng: 80.6291, openNote: "24×7 Emergency Care" },
  { id: "hp-vja-gggh", name: "Government General Hospital", kind: "hospital", address: "NH-16, Gunadala, Vijayawada", lat: 16.5218, lng: 80.6626, openNote: "24×7 Casualty & Trauma" },
  { id: "hp-vja-manipal", name: "Manipal Hospital Vijayawada", kind: "hospital", address: "NH-16, Tadepalli", lat: 16.4847, lng: 80.6161, openNote: "24×7 Emergency & Ambulance" },
  { id: "hp-vja-ayush", name: "Aayush Hospitals", kind: "hospital", address: "Ring Road, Ramavarappadu", lat: 16.5237, lng: 80.6744, openNote: "24×7 Emergency Care" },
  { id: "hp-vja-rly-hub", name: "Vijayawada Junction (24h Transit)", kind: "hub", address: "Main Entrance, Tarapet", lat: 16.5186, lng: 80.6199, openNote: "24×7 RPF & Railway Helpdesk" },
  { id: "hp-vja-pnbs-hub", name: "Pandit Nehru Bus Station", kind: "hub", address: "APSRTC Terminal, Krishna Lanka", lat: 16.5097, lng: 80.6177, openNote: "24×7 Busy Transit & Police Outpost" },
  { id: "hp-vja-benz-hub", name: "Benz Circle Junction Hub", kind: "hub", address: "MG Rd & NH-16 Crossing", lat: 16.4995, lng: 80.6540, openNote: "24×7 Traffic Booth & Commercial Hub" },
  { id: "hp-vja-airport-hub", name: "Vijayawada Airport Terminal", kind: "hub", address: "Gannavaram", lat: 16.5304, lng: 80.7968, openNote: "24×7 CISF Security & Prepaid Cabs" },
];

export const NATIONAL_EMERGENCY_CONTACTS: EmergencyContact[] = [
  { number: "112", title: "Emergency", subtitle: "All-India police, fire or ambulance", href: "tel:112" },
  { number: "100", title: "Police", subtitle: "State Police emergency", href: "tel:100" },
  { number: "1091", title: "Women helpline", subtitle: "Answered by the police", href: "tel:1091" },
  { number: "181", title: "Women helpline", subtitle: "24×7 support & counselling", href: "tel:181" },
  { number: "108", title: "Ambulance", subtitle: "Emergency medical service", href: "tel:108" },
  { number: "1098", title: "Child helpline", subtitle: "For children in danger", href: "tel:1098" },
];

export const VIJAYAWADA_POLICE_HELPLINES: EmergencyContact[] = [
  { number: "0866 2576956", title: "Vijayawada Police Control Room", subtitle: "Open day and night", href: "tel:+918662576956" },
  { number: "94409 06878", title: "Police Control Room (mobile)", subtitle: "Open day and night", href: "tel:+919440906878" },
  { number: "0866 2490934", title: "Mahila Police Station", subtitle: "Women's police station, Vijayawada", href: "tel:+918662490934" },
  { number: "79934 85111", title: "Shakthi team on WhatsApp", subtitle: "AP Police women & child safety wing", href: "https://wa.me/917993485111", isWhatsApp: true },
];