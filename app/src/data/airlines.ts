export type Airline = { id: string; name: string; base: string; careers: string; tracked: boolean };

/** tracked = the collector reads its event dates. The others publish no public date list we could read. */
export const AIRLINES: Airline[] = [
  { id: 'emirates', name: 'Emirates', base: 'Dubai', careers: 'https://www.emiratesgroupcareers.com/cabin-crew/', tracked: true },
  { id: 'etihad', name: 'Etihad Airways', base: 'Abu Dhabi', careers: 'https://careers.etihad.com/teams/cabin-crew', tracked: true },
  { id: 'wizzair', name: 'Wizz Air', base: 'Bases across Europe', careers: 'https://careers.wizzair.com/go/Cabin-Crew-Jobs/5258701/', tracked: true },
  { id: 'ryanair', name: 'Ryanair Group', base: 'Bases across Europe', careers: 'https://careers.ryanair.com/cabin-crew/', tracked: true },
  { id: 'airarabia', name: 'Air Arabia', base: 'Sharjah', careers: 'https://www.airarabiagroupcareers.com/gb/en/cabin-crew-and-cabin-service', tracked: false },
  { id: 'airbaltic', name: 'airBaltic', base: 'Riga', careers: 'https://careers.airbaltic.com/en', tracked: false },
  { id: 'ba', name: 'British Airways', base: 'London', careers: 'https://careers.ba.com/cabin-crew', tracked: false },
  { id: 'cathay', name: 'Cathay Pacific', base: 'Hong Kong', careers: 'https://careers.cathaypacific.com/en', tracked: false },
  { id: 'easyjet', name: 'easyJet', base: 'Bases across Europe', careers: 'https://careers.easyjet.com/', tracked: false },
  { id: 'gulfair', name: 'Gulf Air', base: 'Bahrain', careers: 'https://www.gulfair.com/careers', tracked: false },
  { id: 'jet2', name: 'Jet2', base: 'United Kingdom', careers: 'https://jet2careers.com/', tracked: false },
  { id: 'omanair', name: 'Oman Air', base: 'Muscat', careers: 'https://careers.omanair.com/', tracked: false },
  { id: 'qatar', name: 'Qatar Airways', base: 'Doha', careers: 'https://careers.qatarairways.com/global', tracked: false },
  { id: 'saudia', name: 'Saudia', base: 'Jeddah', careers: 'https://careers.saudia.com/', tracked: false },
  { id: 'singapore', name: 'Singapore Airlines', base: 'Singapore', careers: 'https://www.singaporeair.com/en_UK/us/careers/', tracked: false },
  { id: 'tui', name: 'TUI', base: 'Bases across Europe', careers: 'https://careers.tuigroup.com/en', tracked: false },
  { id: 'turkish', name: 'Turkish Airlines', base: 'Istanbul', careers: 'https://careers.turkishairlines.com/', tracked: false },
  { id: 'virgin', name: 'Virgin Atlantic', base: 'London', careers: 'https://careers.virginatlantic.com/', tracked: false },
  { id: 'volotea', name: 'Volotea', base: 'Bases across Europe', careers: 'https://www.volotea.com/en/careers/', tracked: false },
];
const byId = Object.fromEntries(AIRLINES.map((a) => [a.id, a]));
export const airlineName = (id: string) => byId[id]?.name ?? id;
export const airlinePage = (id: string) => byId[id]?.careers;
