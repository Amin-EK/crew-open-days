// Airline pages that name only a city (or only a country) are looked up here.
const c = (city, country) => ({ city, country });
export const places = Object.fromEntries(Object.entries({
  France: ['Paris', 'Nice', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Beauvais'],
  Italy: ['Florence', 'Rome', 'Milan', 'Venice', 'Naples', 'Bologna', 'Bergamo', 'Turin', 'Pisa', 'Bari', 'Catania', 'Palermo', 'Cagliari', 'Treviso'],
  Poland: ['Warsaw', 'Krakow', 'Gdansk', 'Katowice', 'Wroclaw', 'Poznan', 'Rzeszow', 'Lodz', 'Lublin'],
  Romania: ['Bucharest', 'Cluj-Napoca', 'Iasi', 'Timisoara', 'Craiova', 'Brasov', 'Suceava', 'Sibiu', 'Constanta'],
  Hungary: ['Budapest', 'Debrecen'], Bulgaria: ['Sofia', 'Varna', 'Plovdiv', 'Burgas'], Albania: ['Tirana'],
  Serbia: ['Belgrade', 'Nis'], 'Bosnia and Herzegovina': ['Sarajevo', 'Tuzla'], 'North Macedonia': ['Skopje'], Moldova: ['Chisinau'],
  Georgia: ['Kutaisi', 'Tbilisi', 'Batumi'], Armenia: ['Yerevan'], Cyprus: ['Larnaca', 'Nicosia', 'Paphos', 'Limassol'],
  'United Kingdom': ['London', 'London Luton', 'London Gatwick', 'London Stansted', 'Luton', 'Gatwick', 'Stansted', 'Newcastle', 'Leeds Bradford', 'Leeds', 'Bournemouth', 'Manchester', 'Birmingham', 'Bristol', 'Edinburgh', 'Glasgow', 'Liverpool', 'Belfast', 'Cardiff', 'East Midlands', 'Prestwick', 'Norwich', 'Exeter'],
  Ireland: ['Dublin', 'Cork', 'Shannon'], Spain: ['Madrid', 'Barcelona', 'Malaga', 'Seville', 'Valencia', 'Alicante', 'Palma', 'Bilbao', 'Girona'],
  Portugal: ['Lisbon', 'Porto', 'Faro'], Germany: ['Berlin', 'Frankfurt', 'Munich', 'Hamburg', 'Cologne', 'Dusseldorf', 'Memmingen', 'Baden-Baden', 'Weeze', 'Nuremberg'],
  Austria: ['Vienna'], Belgium: ['Brussels', 'Charleroi'], Netherlands: ['Amsterdam', 'Eindhoven'], Switzerland: ['Zurich', 'Geneva'],
  Greece: ['Athens', 'Thessaloniki', 'Chania', 'Corfu', 'Rhodes'], Croatia: ['Zagreb', 'Zadar', 'Split', 'Dubrovnik'], Slovakia: ['Bratislava', 'Kosice'],
  'Czech Republic': ['Prague', 'Brno'], Lithuania: ['Vilnius', 'Kaunas'], Latvia: ['Riga'], Estonia: ['Tallinn'], Sweden: ['Stockholm', 'Gothenburg'],
  Denmark: ['Copenhagen', 'Billund'], Norway: ['Oslo'], Finland: ['Helsinki'], Malta: ['Malta'], Turkey: ['Istanbul', 'Ankara', 'Izmir', 'Antalya'],
  Jordan: ['Amman'], Lebanon: ['Beirut'], Egypt: ['Cairo', 'Alexandria'], Morocco: ['Casablanca', 'Marrakech', 'Rabat', 'Agadir', 'Tangier'], Tunisia: ['Tunis'], Algeria: ['Algiers'],
  'United Arab Emirates': ['Abu Dhabi', 'Dubai', 'Sharjah'], 'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam'], Qatar: ['Doha'], Kuwait: ['Kuwait City'], Bahrain: ['Manama'], Oman: ['Muscat'],
  'Hong Kong': ['Hong Kong'], Thailand: ['Bangkok', 'Krabi', 'Phuket', 'Chiang Mai'], Indonesia: ['Bali', 'Jakarta'], Malaysia: ['Kuala Lumpur'], Singapore: ['Singapore'], Philippines: ['Manila'], Vietnam: ['Hanoi', 'Ho Chi Minh City'],
  India: ['Mumbai', 'Delhi', 'New Delhi', 'Bangalore', 'Kolkata', 'Chennai', 'Kochi', 'Hyderabad'], 'Sri Lanka': ['Colombo'], Nepal: ['Kathmandu'], Pakistan: ['Karachi', 'Lahore', 'Islamabad'],
  China: ['Beijing', 'Shanghai', 'Guangzhou'], Japan: ['Tokyo', 'Osaka'], 'South Korea': ['Seoul', 'Busan'], Taiwan: ['Taipei'], Kazakhstan: ['Almaty', 'Astana'], Uzbekistan: ['Tashkent'],
  Australia: ['Sydney', 'Melbourne', 'Brisbane', 'Perth'], 'New Zealand': ['Auckland'], 'South Africa': ['Johannesburg', 'Cape Town', 'Durban'], Kenya: ['Nairobi'], Brazil: ['Sao Paulo', 'Rio de Janeiro'],
  Canada: ['Toronto', 'Montreal', 'Vancouver'], 'United States': ['New York', 'Los Angeles', 'Miami', 'Chicago'],
}).flatMap(([country, cities]) => cities.map((x) => [x.toLowerCase(), c(x, country)])));
Object.assign(places, {
  'london, luton': c('London Luton', 'United Kingdom'), luton: c('London Luton', 'United Kingdom'), 'london, gatwick': c('London Gatwick', 'United Kingdom'),
  moldova: c('Chisinau', 'Moldova'), malta: c('Malta', 'Malta'), kraków: c('Krakow', 'Poland'), 'milan bergamo': c('Bergamo', 'Italy'), stansted: c('London Stansted', 'United Kingdom'),
});
const r = {
  Europe: 'France|Italy|Poland|Romania|Hungary|Bulgaria|Albania|Serbia|Bosnia and Herzegovina|Bosnia|North Macedonia|Macedonia|Montenegro|Kosovo|Moldova|Georgia|Armenia|Azerbaijan|Cyprus|United Kingdom|UK|Ireland|Spain|Portugal|Germany|Austria|Belgium|Netherlands|Switzerland|Greece|Croatia|Slovenia|Slovakia|Czech Republic|Czechia|Lithuania|Latvia|Estonia|Sweden|Denmark|Norway|Finland|Iceland|Malta|Luxembourg|Turkey|Türkiye|Ukraine|Russia|Belarus',
  'Middle East': 'Jordan|Lebanon|United Arab Emirates|UAE|Saudi Arabia|Qatar|Kuwait|Bahrain|Oman|Iraq|Iran|Syria|Yemen|Israel',
  Africa: 'Egypt|Morocco|Tunisia|Algeria|South Africa|Kenya|Ethiopia|Nigeria|Ghana|Uganda|Tanzania|Zimbabwe|Zambia|Senegal|Cameroon|Ivory Coast|Cote d\'Ivoire|Mauritius|Madagascar|Rwanda|Namibia|Botswana|Angola|Sudan|Seychelles',
  Asia: 'Hong Kong|Thailand|Indonesia|Malaysia|Singapore|Philippines|Vietnam|India|Sri Lanka|Nepal|Pakistan|Bangladesh|China|Japan|South Korea|Korea|Taiwan|Kazakhstan|Uzbekistan|Kyrgyzstan|Tajikistan|Turkmenistan|Mongolia|Myanmar|Cambodia|Laos|Maldives|Macau|Bhutan',
  Oceania: 'Australia|New Zealand|Fiji',
  'North America': 'United States|USA|United States of America|Canada|Mexico|Cuba|Jamaica|Dominican Republic|Costa Rica|Panama|Guatemala|Puerto Rico',
  'South America': 'Brazil|Argentina|Chile|Colombia|Peru|Uruguay|Ecuador|Paraguay|Bolivia|Venezuela',
};
export const regions = Object.fromEntries(Object.entries(r).flatMap(([region, list]) => list.split('|').map((x) => [x, region])));
