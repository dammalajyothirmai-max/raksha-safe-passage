import type { EmergencyContact } from "@/lib/route-types";

export interface HelplineProfile {
  key: string;
  label: string;
  state: string;
  contacts: EmergencyContact[];
}

export const CITY_HELPLINE_PROFILES: Record<string, HelplineProfile> = {
  vijayawada: {
    key: "city:vijayawada",
    label: "Vijayawada police helplines",
    state: "Andhra Pradesh",
    contacts: [
      { number: "0866 2576956", title: "Vijayawada Police Control Room", subtitle: "Open day and night", href: "tel:+918662576956" },
      { number: "94409 06878", title: "Police Control Room (mobile)", subtitle: "Open day and night", href: "tel:+919440906878" },
      { number: "0866 2490934", title: "Mahila Police Station", subtitle: "Women's police station, Vijayawada", href: "tel:+918662490934" },
      { number: "79934 85111", title: "Shakthi team on WhatsApp", subtitle: "AP Police women & child safety wing", href: "https://wa.me/917993485111", isWhatsApp: true },
    ],
  },
  visakhapatnam: {
    key: "city:visakhapatnam",
    label: "Visakhapatnam police helplines",
    state: "Andhra Pradesh",
    contacts: [
      { number: "0891 2578155", title: "Visakhapatnam Police Control", subtitle: "Visakhapatnam Police", href: "tel:+918912578155" },
      { number: "80420 03339", title: "Visakhapatnam Police WhatsApp", subtitle: "Report safety concerns on WhatsApp", href: "https://wa.me/918042003339", isWhatsApp: true },
      { number: "79934 85111", title: "Shakthi team on WhatsApp", subtitle: "AP Police women & child safety wing", href: "https://wa.me/917993485111", isWhatsApp: true },
      { number: "1090", title: "Crime Stopper", subtitle: "Andhra Pradesh Police helpline", href: "tel:1090" },
    ],
  },
  hyderabad: {
    key: "city:hyderabad",
    label: "Hyderabad police helplines",
    state: "Telangana",
    contacts: [
      { number: "040 27852355", title: "Hyderabad SHE Teams", subtitle: "Women's safety wing, Hyderabad Police", href: "tel:+914027852355" },
      { number: "94906 16555", title: "SHE Teams on WhatsApp", subtitle: "Report harassment anonymously", href: "https://wa.me/919490616555", isWhatsApp: true },
      { number: "1073", title: "Hyderabad Traffic Help", subtitle: "Telangana Police traffic support", href: "tel:1073" },
      { number: "1090", title: "Crime Stopper", subtitle: "Telangana Police helpline", href: "tel:1090" },
    ],
  },
  bengaluru: {
    key: "city:bengaluru",
    label: "Bengaluru police helplines",
    state: "Karnataka",
    contacts: [
      { number: "94808 01000", title: "Namma 112 on WhatsApp", subtitle: "Bengaluru City Police control room", href: "https://wa.me/919480801000", isWhatsApp: true },
      { number: "080 22943224", title: "Vanitha Sahayavani", subtitle: "Bengaluru Police women's helpline", href: "tel:+918022943224" },
      { number: "080 22868444", title: "Auto & Cab Harassment Helpline", subtitle: "Bengaluru Traffic Police", href: "tel:+918022868444" },
      { number: "080 22943226", title: "Senior Citizens Helpline", subtitle: "Bengaluru City Police", href: "tel:+918022943226" },
    ],
  },
  mumbai: {
    key: "city:mumbai",
    label: "Mumbai police helplines",
    state: "Maharashtra",
    contacts: [
      { number: "103", title: "Mumbai Women's Helpline", subtitle: "24×7 police help for women & children", href: "tel:103" },
      { number: "022 22621855", title: "Mumbai Police Control Room", subtitle: "Open day and night", href: "tel:+912222621855" },
      { number: "022 22633333", title: "Mahila Sahayata Cell", subtitle: "Mumbai Police women's assistance", href: "tel:+912222633333" },
      { number: "84549 99999", title: "Mumbai Traffic on WhatsApp", subtitle: "Mumbai Traffic Police helpline", href: "https://wa.me/918454999999", isWhatsApp: true },
    ],
  },
  pune: {
    key: "city:pune",
    label: "Pune police helplines",
    state: "Maharashtra",
    contacts: [
      { number: "020 26126296", title: "Pune Police Control Room", subtitle: "Open day and night", href: "tel:+912026126296" },
      { number: "89752 83100", title: "Pune Police on WhatsApp", subtitle: "Citizen alert & emergency WhatsApp", href: "https://wa.me/918975283100", isWhatsApp: true },
      { number: "103", title: "Women's Safety Helpline", subtitle: "Maharashtra Police women's cell", href: "tel:103" },
      { number: "1090", title: "Senior Citizen Helpline", subtitle: "Pune City Police", href: "tel:1090" },
    ],
  },
  chennai: {
    key: "city:chennai",
    label: "Chennai police helplines",
    state: "Tamil Nadu",
    contacts: [
      { number: "044 28447701", title: "Tamil Nadu Police HQ Control", subtitle: "Chennai police headquarters", href: "tel:+914428447701" },
      { number: "103", title: "Chennai Traffic Police", subtitle: "Traffic emergencies & violations", href: "tel:103" },
      { number: "1093", title: "Coastal Security Helpline", subtitle: "Tamil Nadu Police", href: "tel:1093" },
      { number: "1512", title: "Railway Police Helpline", subtitle: "Tamil Nadu Government Railway Police", href: "tel:1512" },
    ],
  },
  delhi: {
    key: "city:delhi",
    label: "Delhi police helplines",
    state: "Delhi",
    contacts: [
      { number: "011 27491106", title: "Delhi Police PCR Control Room", subtitle: "24×7 Police Control Room", href: "tel:+911127491106" },
      { number: "1095", title: "Delhi Traffic Police", subtitle: "24×7 traffic assistance", href: "tel:1095" },
      { number: "1093", title: "North-East Citizens Helpline", subtitle: "Delhi Police Special Cell", href: "tel:1093" },
      { number: "1291", title: "Senior Citizen Helpline", subtitle: "Delhi Police", href: "tel:1291" },
    ],
  },
  kolkata: {
    key: "city:kolkata",
    label: "Kolkata police helplines",
    state: "West Bengal",
    contacts: [
      { number: "033 22505000", title: "Kolkata Police HQ (Lalbazar)", subtitle: "24×7 control room & switchboard", href: "tel:+913322505000" },
      { number: "1090", title: "Kolkata Police Info Helpline", subtitle: "Toll-free police assistance", href: "tel:1090" },
      { number: "1073", title: "Kolkata Traffic Police", subtitle: "Traffic emergencies", href: "tel:1073" },
    ],
  },
  kochi: {
    key: "city:kochi",
    label: "Kochi & Kerala police helplines",
    state: "Kerala",
    contacts: [
      { number: "1515", title: "Pink Police Patrol", subtitle: "Automated women & child patrol", href: "tel:1515" },
      { number: "94979 00000", title: "Kerala Police Message Centre", subtitle: "24×7 police alert desk", href: "tel:+919497900000" },
      { number: "98462 00100", title: "Kerala Railway Police Alert", subtitle: "Train & station passenger safety", href: "tel:+919846200100" },
      { number: "1090", title: "Crime Stopper", subtitle: "Kerala Police toll-free helpline", href: "tel:1090" },
    ],
  },
  ahmedabad: {
    key: "city:ahmedabad",
    label: "Ahmedabad police helplines",
    state: "Gujarat",
    contacts: [
      { number: "079 25630100", title: "Ahmedabad Police Control Room", subtitle: "Commissioner of Police, Ahmedabad", href: "tel:+917925630100" },
      { number: "1800 233 1122", title: "Gujarat Police Helpline", subtitle: "Toll-free state police support", href: "tel:18002331122" },
      { number: "1090", title: "Crime Stopper", subtitle: "Gujarat Police helpline", href: "tel:1090" },
      { number: "079 27560511", title: "District Emergency Centre", subtitle: "Ahmedabad Emergency Operations", href: "tel:+917927560511" },
    ],
  },
  surat: {
    key: "city:surat",
    label: "Surat police helplines",
    state: "Gujarat",
    contacts: [
      { number: "0261 2241301", title: "Surat Police Control Room", subtitle: "Commissioner of Police, Surat", href: "tel:+912612241301" },
      { number: "1800 233 1122", title: "Gujarat Police Helpline", subtitle: "Toll-free state police support", href: "tel:18002331122" },
      { number: "1090", title: "Crime Stopper", subtitle: "Gujarat Police helpline", href: "tel:1090" },
    ],
  },
  vadodara: {
    key: "city:vadodara",
    label: "Vadodara police helplines",
    state: "Gujarat",
    contacts: [
      { number: "0265 2415111", title: "Vadodara Police Control Room", subtitle: "Commissioner of Police, Vadodara", href: "tel:+912652415111" },
      { number: "1800 233 1122", title: "Gujarat Police Helpline", subtitle: "Toll-free state police support", href: "tel:18002331122" },
      { number: "1090", title: "Crime Stopper", subtitle: "Gujarat Police helpline", href: "tel:1090" },
    ],
  },
  rajkot: {
    key: "city:rajkot",
    label: "Rajkot police helplines",
    state: "Gujarat",
    contacts: [
      { number: "0281 2457777", title: "Rajkot Police Control Room", subtitle: "Commissioner of Police, Rajkot", href: "tel:+912812457777" },
      { number: "1800 233 1122", title: "Gujarat Police Helpline", subtitle: "Toll-free state police support", href: "tel:18002331122" },
      { number: "1090", title: "Crime Stopper", subtitle: "Gujarat Police helpline", href: "tel:1090" },
    ],
  },
  gurugram: {
    key: "city:gurugram",
    label: "Gurugram police helplines",
    state: "Haryana",
    contacts: [
      { number: "0124 2316100", title: "Gurugram Police Control Room", subtitle: "Open day and night", href: "tel:+911242316100" },
      { number: "1095", title: "Gurugram Traffic Helpline", subtitle: "Traffic assistance", href: "tel:1095" },
      { number: "1090", title: "Suspicious Activity Helpline", subtitle: "Haryana Police toll-free", href: "tel:1090" },
      { number: "0124 2221559", title: "Senior Citizens Helpline", subtitle: "Gurugram Police", href: "tel:+911242221559" },
    ],
  },
  chandigarh: {
    key: "city:chandigarh",
    label: "Chandigarh police helplines",
    state: "Chandigarh",
    contacts: [
      { number: "0172 2749194", title: "Chandigarh Police Control Room", subtitle: "24×7 Emergency Control Room", href: "tel:+911722749194" },
      { number: "94651 21000", title: "DSP Night Duty Officer", subtitle: "Active 1:00 AM to 6:00 AM daily", href: "tel:+919465121000" },
      { number: "62832 89535", title: "e-Saathi Police on WhatsApp", subtitle: "Chandigarh Police citizen desk", href: "https://wa.me/916283289535", isWhatsApp: true },
      { number: "1073", title: "Chandigarh Traffic Helpline", subtitle: "Traffic emergency response", href: "tel:1073" },
    ],
  },
  bhopal: {
    key: "city:bhopal",
    label: "Bhopal police helplines",
    state: "Madhya Pradesh",
    contacts: [
      { number: "0755 2555922", title: "Bhopal Police Control Room", subtitle: "Open day and night", href: "tel:+917552555922" },
      { number: "1090", title: "MP Women Helpline", subtitle: "Madhya Pradesh Police", href: "tel:1090" },
      { number: "0755 2443655", title: "State Situation Room", subtitle: "Madhya Pradesh Police HQ", href: "tel:+917552443655" },
    ],
  },
};

export const STATE_HELPLINE_PROFILES: Record<string, HelplineProfile> = {
  "Andhra Pradesh": {
    key: "state:Andhra Pradesh",
    label: "Andhra Pradesh police helplines",
    state: "Andhra Pradesh",
    contacts: [
      { number: "79934 85111", title: "Shakthi team on WhatsApp", subtitle: "AP Police women & child safety wing", href: "https://wa.me/917993485111", isWhatsApp: true },
      { number: "1090", title: "Crime Stopper", subtitle: "Andhra Pradesh Police helpline", href: "tel:1090" },
      { number: "1902", title: "AP Citizen Call Center", subtitle: "State assistance & grievance desk", href: "tel:1902" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Telangana: {
    key: "state:Telangana",
    label: "Telangana police helplines",
    state: "Telangana",
    contacts: [
      { number: "1073", title: "Telangana Traffic Help", subtitle: "State Police traffic assistance", href: "tel:1073" },
      { number: "1090", title: "Crime Stopper", subtitle: "Telangana Police helpline", href: "tel:1090" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Karnataka: {
    key: "state:Karnataka",
    label: "Karnataka police helplines",
    state: "Karnataka",
    contacts: [
      { number: "112", title: "Karnataka Police ERSS", subtitle: "24×7 state emergency response", href: "tel:112" },
      { number: "1090", title: "Senior Citizen Helpline", subtitle: "Karnataka Police", href: "tel:1090" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Kerala: {
    key: "state:Kerala",
    label: "Kerala police helplines",
    state: "Kerala",
    contacts: [
      { number: "1515", title: "Pink Police Patrol", subtitle: "Automated women & child patrol", href: "tel:1515" },
      { number: "94979 00000", title: "Kerala Police Message Centre", subtitle: "24×7 police alert desk", href: "tel:+919497900000" },
      { number: "98462 00100", title: "Kerala Railway Police Alert", subtitle: "Train & station passenger safety", href: "tel:+919846200100" },
      { number: "1090", title: "Crime Stopper", subtitle: "Kerala Police toll-free helpline", href: "tel:1090" },
    ],
  },
  "Tamil Nadu": {
    key: "state:Tamil Nadu",
    label: "Tamil Nadu police helplines",
    state: "Tamil Nadu",
    contacts: [
      { number: "044 28447701", title: "Tamil Nadu Police HQ Control", subtitle: "State Police Headquarters", href: "tel:+914428447701" },
      { number: "103", title: "Traffic Police Helpline", subtitle: "All Tamil Nadu commissionerates", href: "tel:103" },
      { number: "1093", title: "Coastal Security Helpline", subtitle: "Tamil Nadu Police", href: "tel:1093" },
      { number: "1512", title: "Railway Police Helpline", subtitle: "Tamil Nadu Government Railway Police", href: "tel:1512" },
    ],
  },
  Maharashtra: {
    key: "state:Maharashtra",
    label: "Maharashtra police helplines",
    state: "Maharashtra",
    contacts: [
      { number: "103", title: "Maharashtra Women's Helpline", subtitle: "24×7 police help for women & children", href: "tel:103" },
      { number: "022 22026636", title: "DGP Control Room", subtitle: "Maharashtra State Police HQ", href: "tel:+912222026636" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Delhi: CITY_HELPLINE_PROFILES["delhi"]!,
  Chandigarh: CITY_HELPLINE_PROFILES["chandigarh"]!,
  "West Bengal": {
    key: "state:West Bengal",
    label: "West Bengal police helplines",
    state: "West Bengal",
    contacts: [
      { number: "033 22143024", title: "West Bengal Police Control", subtitle: "State Police control room", href: "tel:+913322143024" },
      { number: "1090", title: "Police Info & Crime Stopper", subtitle: "Toll-free assistance", href: "tel:1090" },
      { number: "1073", title: "Traffic Emergency Helpline", subtitle: "Traffic police assistance", href: "tel:1073" },
    ],
  },
  "Uttar Pradesh": {
    key: "state:Uttar Pradesh",
    label: "Uttar Pradesh police helplines",
    state: "Uttar Pradesh",
    contacts: [
      { number: "1090", title: "Women Power Line", subtitle: "UP Police 24×7 women's safety helpline", href: "tel:1090" },
      { number: "1076", title: "UP Citizen Helpline", subtitle: "State emergency & support desk", href: "tel:1076" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Rajasthan: {
    key: "state:Rajasthan",
    label: "Rajasthan police helplines",
    state: "Rajasthan",
    contacts: [
      { number: "1090", title: "Garima Women Helpline", subtitle: "Rajasthan Police women & senior safety", href: "tel:1090" },
      { number: "87648 66090", title: "Nirbhaya Squad on WhatsApp", subtitle: "Rajasthan Police women's safety squad", href: "https://wa.me/918764866090", isWhatsApp: true },
      { number: "1095", title: "Rajasthan Traffic Police", subtitle: "Traffic emergency assistance", href: "tel:1095" },
    ],
  },
  Gujarat: {
    key: "state:Gujarat",
    label: "Gujarat police helplines",
    state: "Gujarat",
    contacts: [
      { number: "1800 233 1122", title: "Gujarat Police Helpline", subtitle: "Toll-free state police support", href: "tel:18002331122" },
      { number: "1090", title: "Crime Stopper", subtitle: "Gujarat Police helpline", href: "tel:1090" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  "Madhya Pradesh": {
    key: "state:Madhya Pradesh",
    label: "Madhya Pradesh police helplines",
    state: "Madhya Pradesh",
    contacts: [
      { number: "1090", title: "MP Women Helpline", subtitle: "Madhya Pradesh Police women's cell", href: "tel:1090" },
      { number: "0755 2501000", title: "MP Police HQ Exchange", subtitle: "State Police Headquarters, Bhopal", href: "tel:+917552501000" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Bihar: {
    key: "state:Bihar",
    label: "Bihar police helplines",
    state: "Bihar",
    contacts: [
      { number: "0612 2294318", title: "Bihar Police Helpline", subtitle: "State Police Headquarters, Patna", href: "tel:+916122294318" },
      { number: "1800 345 6149", title: "Bihar Police Help Desk", subtitle: "24×7 toll-free citizen support", href: "tel:18003456149" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Odisha: {
    key: "state:Odisha",
    label: "Odisha police helplines",
    state: "Odisha",
    contacts: [
      { number: "0671 2304001", title: "Odisha Police Control Room", subtitle: "State Police Headquarters, Cuttack", href: "tel:+916712304001" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
      { number: "1512", title: "Railway Police Helpline", subtitle: "Government Railway Police", href: "tel:1512" },
    ],
  },
  Uttarakhand: {
    key: "state:Uttarakhand",
    label: "Uttarakhand police helplines",
    state: "Uttarakhand",
    contacts: [
      { number: "0135 2712685", title: "Uttarakhand Police Control Room", subtitle: "Open day and night", href: "tel:+911352712685" },
      { number: "0135 2716233", title: "Police Emergency Desk", subtitle: "Uttarakhand Police Aapatkalin line", href: "tel:+911352716233" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  "Himachal Pradesh": {
    key: "state:Himachal Pradesh",
    label: "Himachal Pradesh police helplines",
    state: "Himachal Pradesh",
    contacts: [
      { number: "1515", title: "Gudiya Women Helpline", subtitle: "Himachal Pradesh women's safety", href: "tel:1515" },
      { number: "0177 2929688", title: "State Emergency Control Room", subtitle: "24×7 disaster & emergency desk", href: "tel:+911772929688" },
      { number: "0177 2620331", title: "HP Cyber Crime Cell", subtitle: "Himachal Pradesh Police", href: "tel:+911772620331" },
    ],
  },
  Haryana: {
    key: "state:Haryana",
    label: "Haryana police helplines",
    state: "Haryana",
    contacts: [
      { number: "1090", title: "Crime Stopper", subtitle: "Haryana Police toll-free helpline", href: "tel:1090" },
      { number: "1095", title: "Traffic Police Helpline", subtitle: "Haryana traffic assistance", href: "tel:1095" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
    ],
  },
  Goa: {
    key: "state:Goa",
    label: "Goa police helplines",
    state: "Goa",
    contacts: [
      { number: "1091", title: "Goa Women Police Helpline", subtitle: "24×7 answered by women police officers", href: "tel:1091" },
      { number: "1930", title: "Cyber Crime Helpline", subtitle: "Report online harassment or fraud", href: "tel:1930" },
      { number: "1512", title: "Railway Police Helpline", subtitle: "Government Railway Police", href: "tel:1512" },
    ],
  },
};

export const HIGHWAY_INTERCITY_HELPLINES: EmergencyContact[] = [
  { number: "1033", title: "National Highway Helpline", subtitle: "24×7 NHAI patrol, crane & medical aid", href: "tel:1033" },
  { number: "139", title: "Railway Security (RPF)", subtitle: "24×7 train & station safety helpline", href: "tel:139" },
];