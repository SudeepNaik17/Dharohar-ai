import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashPwd(pwd: string) {
  return bcrypt.hash(pwd, 12);
}

async function main() {
  console.log('Seeding Dharohar Heritage Portal database...');

  // 1. Languages
  const languages = [
    { code: 'en', name: 'English', nativeName: 'English', direction: 'ltr', isActive: true, isDefault: true },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', direction: 'ltr', isActive: true, isDefault: false },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', direction: 'ltr', isActive: true, isDefault: false },
  ];
  for (const lang of languages) {
    await prisma.language.upsert({ where: { code: lang.code }, create: lang, update: lang });
  }

  // 2. Demo Users (Admin, Contributor, Registered User)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@dharohar.org' },
    create: {
      email: 'admin@dharohar.org',
      passwordHash: await hashPwd('Admin@1234'),
      role: 'ADMIN',
      status: 'ACTIVE',
      authProvider: 'LOCAL',
      emailVerified: true,
      profile: {
        create: {
          fullName: 'Dr. Ananya Deshmukh',
          displayName: 'Ananya',
          bio: 'Chief Archivist and Cultural Historian overseeing curation and verification on Dharohar.',
          location: 'Bengaluru',
          state: 'Karnataka',
          country: 'India',
          expertise: 'Epigraphy & South Indian Temple Architecture',
          preferredLanguage: 'en',
        },
      },
    },
    update: {},
    include: { profile: true },
  });

  const contributorUser = await prisma.user.upsert({
    where: { email: 'contributor@dharohar.org' },
    create: {
      email: 'contributor@dharohar.org',
      passwordHash: await hashPwd('Contrib@1234'),
      role: 'CONTRIBUTOR',
      status: 'ACTIVE',
      authProvider: 'LOCAL',
      emailVerified: true,
      profile: {
        create: {
          fullName: 'Raghavendra Kulkarni',
          displayName: 'Raghav',
          bio: 'Field researcher documenting Deccan stepwells, Vijayanagara ruins, and Yakshagana traditions.',
          location: 'Mysuru',
          state: 'Karnataka',
          country: 'India',
          expertise: 'Oral Traditions & Regional Architecture',
          preferredLanguage: 'kn',
        },
      },
    },
    update: {},
    include: { profile: true },
  });

  const regularUser = await prisma.user.upsert({
    where: { email: 'user@dharohar.org' },
    create: {
      email: 'user@dharohar.org',
      passwordHash: await hashPwd('User@1234'),
      role: 'USER',
      status: 'ACTIVE',
      authProvider: 'LOCAL',
      emailVerified: true,
      profile: {
        create: {
          fullName: 'Meera Nair',
          displayName: 'Meera',
          bio: 'Architecture student and heritage traveler exploring classical Indian monuments.',
          location: 'Kochi',
          state: 'Kerala',
          country: 'India',
          preferredLanguage: 'en',
        },
      },
    },
    update: {},
    include: { profile: true },
  });

  // 3. Heritage Categories (12 categories from spec)
  const categoryData = [
    { name: 'Historical Monuments', slug: 'historical-monuments', description: 'Palaces, forts, citadels, and iconic architectural landmarks spanning dynasties.', icon: 'landmark', colorHex: '#1F3657', sortOrder: 1 },
    { name: 'Temples and Architecture', slug: 'temples-and-architecture', description: 'Sacred Dravidian, Nagara, Vesara, and rock-cut temple complexes.', icon: 'building-2', colorHex: '#B88224', sortOrder: 2 },
    { name: 'Museums', slug: 'museums', description: 'Curated repositories safeguarding sculpture, textiles, numismatics, and rare relics.', icon: 'library', colorHex: '#50745D', sortOrder: 3 },
    { name: 'Traditional Arts and Crafts', slug: 'traditional-arts-and-crafts', description: 'Handlooms, metalwork, woodcarving, miniature painting, and stone craft lineages.', icon: 'palette', colorHex: '#B85633', sortOrder: 4 },
    { name: 'Folk Music', slug: 'folk-music', description: 'Regional vocal traditions, ballads, percussive ensembles, and devotional songs.', icon: 'music', colorHex: '#794D19', sortOrder: 5 },
    { name: 'Dance Forms', slug: 'dance-forms', description: 'Classical and folk performance lineages uniting rhythm, storytelling, and costume.', icon: 'sparkles', colorHex: '#9C4327', sortOrder: 6 },
    { name: 'Festivals', slug: 'festivals', description: 'Seasonal observances, harvest celebrations, and living civic pageants.', icon: 'flame', colorHex: '#CF9832', sortOrder: 7 },
    { name: 'Traditional Food', slug: 'traditional-food', description: 'Ancestral culinary practices, regional spices, temple prasad, and heritage recipes.', icon: 'utensils', colorHex: '#3E5C4A', sortOrder: 8 },
    { name: 'Historical Documents', slug: 'historical-documents', description: 'Royal edicts, copper-plate grants, treaties, and archival correspondence.', icon: 'file-text', colorHex: '#27466F', sortOrder: 9 },
    { name: 'Manuscripts', slug: 'manuscripts', description: 'Palm-leaf folios, illustrated codices, astronomical treatises, and epigraphic texts.', icon: 'scroll-text', colorHex: '#643E1B', sortOrder: 10 },
    { name: 'Oral Histories', slug: 'oral-histories', description: 'Intergenerational testimonies, village lore, and recorded community memories.', icon: 'mic', colorHex: '#5178A9', sortOrder: 11 },
    { name: 'Cultural Traditions', slug: 'cultural-traditions', description: 'Living customs, agrarian knowledge, crafts guilds, and regional ceremonies.', icon: 'compass', colorHex: '#334A3D', sortOrder: 12 },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoryData) {
    const record = await prisma.heritageCategory.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 4. Tags
  const tagNames = [
    'UNESCO World Heritage', 'Vijayanagara', 'Chola Dynasty', 'Rock-Cut Architecture',
    'Mughal Era', 'Rajputana', 'Buddhist Heritage', 'Wodeyar Dynasty',
    'Dravidian Style', 'Living Tradition', 'Karnatic Heritage', 'Stepwells',
    'Coastal Temple', 'Maratha History', 'Epigraphy', 'Museum Collection',
  ];
  const tagMap = new Map<string, string>();
  for (const name of tagNames) {
    const slug = name.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
    const t = await prisma.tag.upsert({ where: { slug }, create: { name, slug }, update: {} });
    tagMap.set(name, t.id);
  }

  // 5. Heritage Items (16 rich sites across India — using reliable local images generated in /client/public/images/)
  const heritageItems = [
    {
      title: 'Hampi — Group of Monuments',
      slug: 'hampi-group-of-monuments',
      subtitle: 'Capital of the 14th-century Vijayanagara Empire',
      categorySlug: 'historical-monuments',
      heritageType: 'TANGIBLE',
      historicalPeriod: '14th–16th Century CE',
      eraYearStart: 1336,
      eraYearEnd: 1565,
      unescoStatus: true,
      isFeatured: true,
      popularityScore: 98,
      viewCount: 1420,
      coverImageUrl: '/images/hero-hampi.jpg',
      shortDescription: 'Vast riverside ruins of granite temples, royal pavilions, and the iconic Stone Chariot framed by the boulder-strewn Tungabhadra valley.',
      detailedDescription: 'Spread over more than 4,000 hectares in Vijayanagara district, Hampi was once one of the largest and wealthiest urban centers in the medieval world. Serving as the capital of the Vijayanagara Empire from 1336 until 1565, its sacred center around the Virupaksha Temple and Vittala complex stands alongside the royal enclosure featuring the Lotus Mahal, Elephant Stables, and intricate hydraulic aqueducts.',
      historicalBackground: 'Founded by Harihara I and Bukka Raya I of the Sangama dynasty in 1336 CE, Vijayanagara reached its cultural zenith under Emperor Krishnadevaraya (1509–1529 CE). Foreign chroniclers such as Abdur Razzaq, Domingo Paes, and Fernao Nuniz described bustling spice markets, diamond exchanges, and monumental stone architecture thriving along the Tungabhadra River.',
      culturalSignificance: 'Hampi represents the pinnacle of late Dravidian temple engineering blended with Indo-Islamic courtly elements. The Virupaksha Temple remains an active pilgrimage sanctuary, continuing centuries-old festival processions and musical patronage.',
      architecturalInfo: 'Constructed primarily in local golden-pink granite, monuments display soaring multi-tiered gopurams, monolithic Nandi statues, ornate Yali pillars, and the famous musical pillars of the Vittala Temple mandapa.',
      referencesText: 'Archaeological Survey of India (ASI) Monument Catalogue; UNESCO World Heritage List Ref. 241; Domingo Paes Chronicle (1520).',
      location: { city: 'Hampi', district: 'Vijayanagara', state: 'Karnataka', country: 'India', region: 'Deccan', latitude: 15.335, longitude: 76.46 },
      tags: ['UNESCO World Heritage', 'Vijayanagara', 'Dravidian Style'],
      timelines: [
        { yearLabel: '1336 CE', yearNumeric: 1336, title: 'Founding of Vijayanagara', description: 'Harihara I and Bukka Raya I establish the capital city along the southern bank of the Tungabhadra.', era: 'Sangama Dynasty' },
        { yearLabel: '1509 CE', yearNumeric: 1509, title: 'Golden Age of Krishnadevaraya', description: 'Major expansions of the Vittala Temple, Hazara Rama Temple, and bazaar complexes begin.', era: 'Tuluva Dynasty' },
        { yearLabel: '1565 CE', yearNumeric: 1565, title: 'Battle of Talikota', description: 'The royal capital is abandoned following the coalition victory, leaving monumental ruins preserved across the valley.', era: 'Late Vijayanagara' },
        { yearLabel: '1986 CE', yearNumeric: 1986, title: 'UNESCO Inscription', description: 'The Group of Monuments at Hampi is inscribed on the UNESCO World Heritage List.', era: 'Modern Conservation' },
      ],
    },
    {
      title: 'Mysore Palace (Amba Vilas)',
      slug: 'mysore-palace-amba-vilas',
      subtitle: 'Royal seat of the Wadiyar dynasty',
      categorySlug: 'historical-monuments',
      heritageType: 'TANGIBLE',
      historicalPeriod: '19th–20th Century CE',
      eraYearStart: 1897,
      eraYearEnd: 1912,
      unescoStatus: false,
      isFeatured: true,
      popularityScore: 96,
      viewCount: 1295,
      coverImageUrl: '/images/mysore-palace.jpg',
      shortDescription: 'Grand Indo-Saracenic royal palace celebrated for its stained-glass pavilions, painted durbar halls, and illumination during Dasara.',
      detailedDescription: 'Completed in 1912 after fire destroyed the earlier wooden palace in 1897, Amba Vilas Palace stands at the heart of Mysuru surrounded by manicured lawns and heritage gateways. Designed by British architect Henry Irwin in close collaboration with the Wadiyar court, its halls harmonize Rajput, Mughal, Hindu, and Gothic elements into a unified royal silhouette.',
      historicalBackground: 'The Wadiyar dynasty ruled the Kingdom of Mysore from 1399 until Indian independence. Following the 1897 fire during Princess Jayalakshmanni’s wedding, Queen Regent Maharani Kempa Nanjammanni Vani Vilasa Sannidhana commissioned a grand fire-resistant stone palace constructed with pink marble domes, cast-iron pillars from Glasgow, and intricately carved rosewood doors.',
      culturalSignificance: 'Mysore Palace is the ceremonial centerpiece of Nada Habba Mysuru Dasara, a ten-day state festival tracing back to the Vijayanagara traditions inherited by Raja Wadiyar I in 1610 CE.',
      architecturalInfo: 'Three-storied gray granite facade crowned by five-story tower rising 145 feet with a gilded dome. Features the Kalyana Mantapa octagonal marriage hall with stained glass ceiling depicting peacocks and geometric flora.',
      referencesText: 'Karnataka State Archives; Mysore Palace Board Documentation; Henry Irwin Architectural Ledger (1912).',
      location: { city: 'Mysuru', district: 'Mysuru', state: 'Karnataka', country: 'India', region: 'Old Mysore', latitude: 12.3052, longitude: 76.6552 },
      tags: ['Wodeyar Dynasty', 'Living Tradition'],
      timelines: [
        { yearLabel: '1399 CE', yearNumeric: 1399, title: 'Wadiyar Rule Begins', description: 'The Wadiyar dynasty establishes its stronghold at Mysore.', era: 'Medieval' },
        { yearLabel: '1897 CE', yearNumeric: 1897, title: 'Reconstruction Commissioned', description: 'After a fire damages the Old Wooden Palace, architects are commissioned to design Amba Vilas.', era: 'Colonial / Princely' },
        { yearLabel: '1912 CE', yearNumeric: 1912, title: 'Completion of Amba Vilas', description: 'The new Indo-Saracenic stone palace opens under Maharaja Krishnaraja Wadiyar IV.', era: '20th Century' },
      ],
    },
    {
      title: 'Brihadeeswarar Temple',
      slug: 'brihadeeswarar-temple-thanjavur',
      subtitle: 'Monumental Chola granite temple of Rajaraja I',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '11th Century CE',
      eraYearStart: 1003,
      eraYearEnd: 1010,
      unescoStatus: true,
      isFeatured: true,
      popularityScore: 95,
      viewCount: 1180,
      coverImageUrl: '/images/temple-architecture.jpg',
      shortDescription: 'Towering 66-meter vimana crowned by a carved stone finial, exemplar of Imperial Chola engineering and bronze patronage.',
      detailedDescription: 'Dedicated to Shiva as Rajarajeshvara, the Brihadeeswarar Temple in Thanjavur rises dramatically above the Kaveri delta plains. Built entirely of granite transported from quarries over 60 km away without mortar, its hollow pyramidal vimana remains one of the tallest temple towers in South Asia.',
      historicalBackground: 'Commissioned by Chola Emperor Rajaraja I in 1003 CE and consecrated in 1010 CE, the temple served not only as a royal shrine but also as an administrative, educational, and artistic hub. Extensive Tamil inscriptions incised along the plinth record donations of gold, bronze icons, land grants, dancers, musicians, and temple accountants.',
      culturalSignificance: 'Part of UNESCO’s Great Living Chola Temples, Brihadeeswarar houses exquisite Chola frescoes beneath later Nayaka murals and preserves classical Bharatanatyam karana reliefs depicting 81 sculpted dance postures.',
      architecturalInfo: 'Dravidian axial plan inside fortified double prakara walls. Interlocking dry-masonry granite blocks rise 66 meters to an octagonal shikhara crowned with a massive monolithic cupola.',
      referencesText: 'UNESCO Great Living Chola Temples (Ref. 250); South Indian Inscriptions Vol. II; ASI Thanjavur Circle.',
      location: { city: 'Thanjavur', district: 'Thanjavur', state: 'Tamil Nadu', country: 'India', region: 'Kaveri Delta', latitude: 10.7828, longitude: 79.1318 },
      tags: ['UNESCO World Heritage', 'Chola Dynasty', 'Dravidian Style', 'Epigraphy'],
      timelines: [
        { yearLabel: '1003 CE', yearNumeric: 1003, title: 'Construction Begins', description: 'Rajaraja Chola I initiates the monumental granite temple under royal architect Kunjara Mallan.', era: 'Imperial Chola' },
        { yearLabel: '1010 CE', yearNumeric: 1010, title: 'Royal Consecration', description: 'The temple is consecrated and inscribed with royal administrative endowments.', era: 'Imperial Chola' },
        { yearLabel: '1987 CE', yearNumeric: 1987, title: 'UNESCO World Heritage', description: 'Recognized globally for Chola architectural mastery and living worship traditions.', era: 'Modern Conservation' },
      ],
    },
    {
      title: 'Ajanta Caves',
      slug: 'ajanta-caves',
      subtitle: 'Buddhist rock-cut monasteries and narrative murals',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '2nd Century BCE – 6th Century CE',
      eraYearStart: -200,
      eraYearEnd: 480,
      unescoStatus: true,
      isFeatured: true,
      popularityScore: 94,
      viewCount: 1040,
      coverImageUrl: '/images/rock-caves.jpg',
      shortDescription: 'Horseshoe-shaped basalt ravine housing 30 sculpted Buddhist chaityas and viharas adorned with luminous Jataka frescoes.',
      detailedDescription: 'Carved into the sheer volcanic basalt cliff overlooking the Waghora River gorge in Maharashtra, the 30 rock-cut caves of Ajanta preserve India’s earliest surviving masterpieces of monumental painting. Monastic assembly halls (viharas) and vaulted prayer sanctuaries (chaityagrihas) unfold in two distinct phases spanning seven centuries.',
      historicalBackground: 'The first group of caves emerged during the Satavahana period (2nd–1st century BCE). After a hiatus, magnificent expansion flourished under Vakataka Emperor Harishena in the 5th century CE, funded by royal ministers, guilds, and merchant patrons. Forgotten beneath forest cover until rediscovered in 1819, the caves revolutionized global understanding of classical Asian art.',
      culturalSignificance: 'The serene Bodhisattva Padmapani and Vajrapani paintings shaped artistic canons across Sri Lanka, Tibet, Central Asia, and East Asia.',
      architecturalInfo: 'Excavated top-down from solid basalt using chisels and hammers. Ceiling beams imitate timber carpentry while interior walls received lime-mud plaster painted with mineral pigments.',
      referencesText: 'UNESCO Ref. 242; ASI Aurangabad Circle; Walter Spink Ajanta Chronology Studies.',
      location: { city: 'Ajanta', district: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', country: 'India', region: 'Deccan', latitude: 20.5519, longitude: 75.7033 },
      tags: ['UNESCO World Heritage', 'Rock-Cut Architecture', 'Buddhist Heritage'],
      timelines: [
        { yearLabel: '2nd c. BCE', yearNumeric: -150, title: 'Early Hinayana Phase', description: 'First monastic prayer halls carved along the Waghora cliffside.', era: 'Satavahana' },
        { yearLabel: '462–480 CE', yearNumeric: 470, title: 'Vakataka Golden Phase', description: 'Elaborate Mahayana shrines and renowned Jataka frescoes completed.', era: 'Vakataka' },
        { yearLabel: '1819 CE', yearNumeric: 1819, title: 'Modern Rediscovery', description: 'Caves brought to scholarly documentation and preservation awareness.', era: 'Modern' },
      ],
    },
    {
      title: 'Ellora Caves',
      slug: 'ellora-caves',
      subtitle: 'Multi-faith rock-cut sanctuary featuring Kailasa Temple',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '6th–10th Century CE',
      eraYearStart: 600,
      eraYearEnd: 1000,
      unescoStatus: true,
      isFeatured: false,
      popularityScore: 92,
      viewCount: 940,
      coverImageUrl: '/images/rock-caves.jpg',
      shortDescription: '34 monumental basalt caves uniting Buddhist, Hindu, and Jain shrines, anchored by the monolithic Kailasa Temple.',
      detailedDescription: 'Running for two kilometers along the Charanandri hills, Ellora celebrates religious harmony through extraordinary stone-cutting engineering. Its crown jewel, Cave 16 (Kailasa Temple), was excavated top-down from a single cliff face by removing an estimated 200,000 tons of volcanic rock.',
      historicalBackground: 'Patronized successively by Kalachuri, Chalukya, Rashtrakuta, and Yadava rulers between the 6th and 10th centuries CE, Ellora was strategically positioned along ancient Dakshinapatha trade routes linking the Deccan with western ports.',
      culturalSignificance: 'One of the world’s largest single-rock monolithic architectural achievements and a powerful symbol of coexisting spiritual lineages.',
      architecturalInfo: 'Includes twelve Buddhist caves (1–12), seventeen Hindu caves (13–29), and five Jain caves (30–34), showcasing multi-story halls, carved elephant plinths, and flying stone bridges.',
      referencesText: 'UNESCO Ref. 243; ASI Ellora Documentation.',
      location: { city: 'Verul', district: 'Chhatrapati Sambhajinagar', state: 'Maharashtra', country: 'India', region: 'Deccan', latitude: 20.0268, longitude: 75.178 },
      tags: ['UNESCO World Heritage', 'Rock-Cut Architecture', 'Buddhist Heritage'],
      timelines: [
        { yearLabel: '600 CE', yearNumeric: 600, title: 'Buddhist Monastic Viharas', description: 'Early rock-cut monasteries carved along the southern slope.', era: 'Chalukya' },
        { yearLabel: '757 CE', yearNumeric: 757, title: 'Kailasa Temple Excavation', description: 'Rashtrakuta King Krishna I commissions Cave 16 inspired by Mount Kailasa.', era: 'Rashtrakuta' },
      ],
    },
    {
      title: 'Taj Mahal',
      slug: 'taj-mahal-agra',
      subtitle: 'White marble mausoleum and Mughal charbagh garden',
      categorySlug: 'historical-monuments',
      heritageType: 'TANGIBLE',
      historicalPeriod: '17th Century CE',
      eraYearStart: 1632,
      eraYearEnd: 1653,
      unescoStatus: true,
      isFeatured: true,
      popularityScore: 99,
      viewCount: 1680,
      coverImageUrl: '/images/taj-mahal.jpg',
      shortDescription: 'Luminous Makrana marble funerary complex celebrating symmetrical geometry, pietra dura inlay, and Persianate garden planning.',
      detailedDescription: 'Standing along the southern curve of the Yamuna River in Agra, the Taj Mahal integrates Persian, Central Asian, and Indian architectural idioms inside an enclosed 17-hectare charbagh complex. Flanked symmetrically by a red sandstone mosque and jawab pavilion, its central white marble dome shifts hue from rose-gold at dawn to silver beneath moonlight.',
      historicalBackground: 'Commissioned in 1632 by Mughal Emperor Shah Jahan in memory of Mumtaz Mahal, the monument engaged over 20,000 artisans, calligraphers, and stonecutters led by chief architect Ustad Ahmad Lahori.',
      culturalSignificance: 'Universally celebrated as a masterwork of human creative genius, uniting calligraphic inscriptions from Amanat Khan with intricate semi-precious floral inlays (parchin kari).',
      architecturalInfo: 'Double-shell bulbous dome resting on a high cylindrical drum above an octagonal chamber. Slightly outward-tilted minarets safeguard the main tomb.',
      referencesText: 'UNESCO Ref. 252; ASI Agra Circle.',
      location: { city: 'Agra', district: 'Agra', state: 'Uttar Pradesh', country: 'India', region: 'Braj / Doab', latitude: 27.1751, longitude: 78.0421 },
      tags: ['UNESCO World Heritage', 'Mughal Era'],
      timelines: [
        { yearLabel: '1632 CE', yearNumeric: 1632, title: 'Foundation Laid', description: 'Mausoleum construction commences along the Yamuna riverbank.', era: 'Mughal' },
        { yearLabel: '1648 CE', yearNumeric: 1648, title: 'Main Tomb Completed', description: 'Marble dome and interior calligraphy panels reach completion.', era: 'Mughal' },
        { yearLabel: '1983 CE', yearNumeric: 1983, title: 'UNESCO Inscription', description: 'Inscribed as one of the earliest World Heritage Sites in India.', era: 'Modern' },
      ],
    },
    {
      title: 'Jaipur City Palace',
      slug: 'jaipur-city-palace',
      subtitle: 'Planned Kachwaha royal residence of the Pink City',
      categorySlug: 'historical-monuments',
      heritageType: 'TANGIBLE',
      historicalPeriod: '18th Century CE',
      eraYearStart: 1727,
      eraYearEnd: 1732,
      unescoStatus: true,
      isFeatured: true,
      popularityScore: 91,
      viewCount: 890,
      coverImageUrl: '/images/jaipur-palace.jpg',
      shortDescription: 'Terracotta-pink sandstone courtyards, intricately painted peacock gates, and royal textile museums in historic Jaipur.',
      detailedDescription: 'Conceived within Maharaja Sawai Jai Singh II’s grid-planned capital of Jaipur, the City Palace complex occupies one-seventh of the walled city. Highlights include Mubarak Mahal, Chandra Mahal, Diwan-i-Khas housing giant sterling silver vessels, and Pritam Niwas Chowk’s four seasonal doorways.',
      historicalBackground: 'Built between 1727 and 1732 with layout consultation from architect Vidyadhar Bhattacharya drawing on Shilpa Shastra principles, the palace merged Kachwaha Rajput martial traditions with Mughal courtly aesthetics.',
      culturalSignificance: 'Anchor of Jaipur’s UNESCO-listed walled city, showcasing living Rajput hospitality, miniature painting ateliers, and royal ceremonial textiles.',
      architecturalInfo: 'Pink-ochre lime plaster and red sandstone façades adorned with delicate white foliate filigree, cusped arches, chhatri domes, and carved jharokha balconies.',
      referencesText: 'UNESCO Jaipur City Ref. 1605; Maharaja Sawai Man Singh II Museum Archives.',
      location: { city: 'Jaipur', district: 'Jaipur', state: 'Rajasthan', country: 'India', region: 'Dhundhar', latitude: 26.9258, longitude: 75.8237 },
      tags: ['UNESCO World Heritage', 'Rajputana', 'Museum Collection'],
      timelines: [
        { yearLabel: '1727 CE', yearNumeric: 1727, title: 'City & Palace Founded', description: 'Sawai Jai Singh II shifts capital from Amber to the planned city of Jaipur.', era: 'Kachwaha Rajput' },
        { yearLabel: '1959 CE', yearNumeric: 1959, title: 'Public Museum Established', description: 'Royal chambers open to preserve arms, costumes, and astronomical records.', era: 'Modern' },
      ],
    },
    {
      title: 'Konark Sun Temple',
      slug: 'konark-sun-temple',
      subtitle: '13th-century Surya chariot temple on the Bay of Bengal',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '13th Century CE',
      eraYearStart: 1238,
      eraYearEnd: 1250,
      unescoStatus: true,
      isFeatured: false,
      popularityScore: 90,
      viewCount: 820,
      coverImageUrl: '/images/temple-architecture.jpg',
      shortDescription: 'Monumental Kalinga-style sandstone temple sculpted as Surya’s 24-wheeled chariot pulled by seven rearing stone horses.',
      detailedDescription: 'Rising on the Odisha coastline, the Konark Sun Temple translates solar cosmology into breathtaking stone relief. Twenty-four exquisitely carved wheels serve both as chariot ornaments and working sundials capable of telling time to the minute.',
      historicalBackground: 'Built around 1250 CE by King Narasimhadeva I of the Eastern Ganga dynasty, Konark stood as a towering coastal landmark once known to maritime navigators as the Black Pagoda.',
      culturalSignificance: 'An enduring emblem of Kalinga sculptural artistry and classical Odissi dance iconography preserved in stone.',
      architecturalInfo: 'Khondalite sandstone construction in classic Kalinga plan featuring remaining monumental jagamohana assembly hall and intricately carved dancing platform (nata-mandira).',
      referencesText: 'UNESCO Ref. 246; ASI Bhubaneswar Circle.',
      location: { city: 'Konark', district: 'Puri', state: 'Odisha', country: 'India', region: 'Kalinga', latitude: 19.8876, longitude: 86.0945 },
      tags: ['UNESCO World Heritage', 'Coastal Temple'],
    },
    {
      title: 'Sanchi Stupa',
      slug: 'sanchi-stupa',
      subtitle: 'Ancient Buddhist stone stupa complex founded by Ashoka',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '3rd Century BCE – 12th Century CE',
      eraYearStart: -250,
      eraYearEnd: 1100,
      unescoStatus: true,
      isFeatured: false,
      popularityScore: 88,
      viewCount: 740,
      coverImageUrl: '/images/rock-caves.jpg',
      shortDescription: 'Hemispherical Great Stupa encircled by four magnificently carved stone torana gateways narrating the life of the Buddha.',
      detailedDescription: 'Perched atop a quiet hill in Madhya Pradesh, Sanchi is the oldest surviving stone structure complex in India. Its Great Stupa (Stupa No. 1) blends serene architectural simplicity with exuberant narrative relief carvings across its four cardinal gateways.',
      historicalBackground: 'Originally commissioned in brick by Mauryan Emperor Ashoka in the 3rd century BCE, the stupa was doubled in size and encased in sandstone during the Shunga period, followed by Satavahana gateways in the 1st century BCE.',
      culturalSignificance: 'Preserves early Brahmi donor inscriptions revealing widespread community patronage by merchants, artisans, nuns, and villagers.',
      architecturalInfo: 'Solid hemispherical anda dome topped by square harmika railing and triple-tiered umbrella (chattra), surrounded by elevated circumambulatory path (pradakshinapatha).',
      referencesText: 'UNESCO Ref. 524; John Marshall Sanchi Archaeological Survey.',
      location: { city: 'Sanchi', district: 'Raisen', state: 'Madhya Pradesh', country: 'India', region: 'Malwa', latitude: 23.4793, longitude: 77.7398 },
      tags: ['UNESCO World Heritage', 'Buddhist Heritage', 'Epigraphy'],
    },
    {
      title: 'Yakshagana Bayalata',
      slug: 'yakshagana-bayalata',
      subtitle: 'Coastal Karnataka’s night-long dance-drama tradition',
      categorySlug: 'dance-forms',
      heritageType: 'INTANGIBLE',
      historicalPeriod: '16th Century CE – Present',
      eraYearStart: 1500,
      eraYearEnd: 2026,
      unescoStatus: false,
      isFeatured: true,
      popularityScore: 89,
      viewCount: 790,
      coverImageUrl: '/images/yakshagana-art.jpg',
      shortDescription: 'Vibrant open-air theatrical tradition fusing improvisational dialogue, gilded headgear, thunderous chende percussion, and mythic storytelling.',
      detailedDescription: 'Performed across the coastal and Malenadu districts of Karnataka from dusk until dawn, Yakshagana brings epics like the Mahabharata, Ramayana, and Bhagavata Purana alive through towering kirita headgear, intricate face painting, vigorous footwork, and spontaneous spoken rhetoric.',
      historicalBackground: 'Documented literary references trace Yakshagana’s musical corpus to the 16th-century compositions of Parthi Subba and earlier devotional traditions across Udupi, Dakshina Kannada, and Uttara Kannada.',
      culturalSignificance: 'Sustained by hundreds of touring temple troupes (melas), preserving regional Kannada dialects, acoustic percussion rhythms, and hand-crafted costume artistry.',
      architecturalInfo: 'Staged traditionally in open fields (bayalata) illuminated by oil lamps or dramatic theater spots with a single-curtain entry platform.',
      referencesText: 'Karnataka Janapada Academy; Shivarama Karanth — Yakshagana.',
      location: { city: 'Udupi', district: 'Udupi', state: 'Karnataka', country: 'India', region: 'Karavali', latitude: 13.3409, longitude: 74.7421 },
      tags: ['Living Tradition', 'Karnatic Heritage'],
    },
    {
      title: 'Mattancherry Palace Museum',
      slug: 'mattancherry-palace-museum',
      subtitle: 'Nalukettu heritage residence with Kerala mural galleries',
      categorySlug: 'museums',
      heritageType: 'TANGIBLE',
      historicalPeriod: '16th–17th Century CE',
      eraYearStart: 1545,
      eraYearEnd: 1663,
      unescoStatus: false,
      isFeatured: false,
      popularityScore: 84,
      viewCount: 620,
      coverImageUrl: '/images/mysore-palace.jpg',
      shortDescription: 'Traditional four-winged Kerala courtyard palace safeguarding vivid Ramayana murals, royal palanquins, and maritime heritage.',
      detailedDescription: 'Built around 1545 as a diplomatic gift to the Raja of Kochi and later renovated by Dutch merchants, the Mattancherry Palace pairs modest timber-and-laterite exteriors with richly painted royal bedchambers depicting epic narratives in natural ochre, indigo, and green pigments.',
      historicalBackground: 'Serves as an extraordinary chronicle of Malabar maritime exchange connecting Kochi’s spice ports with European, Arab, and Chinese trading networks.',
      culturalSignificance: 'Houses one of India’s most intact cycles of classical Kerala mural painting alongside royal coronation robes and coin galleries.',
      architecturalInfo: 'Classic Kerala nalukettu plan centered on an open-air courtyard, steep sloping terracotta roofs, carved teak ceilings, and airy verandas.',
      referencesText: 'ASI Thrissur Circle; Kerala State Department of Archaeology.',
      location: { city: 'Kochi', district: 'Ernakulam', state: 'Kerala', country: 'India', region: 'Malabar', latitude: 9.9579, longitude: 76.2594 },
      tags: ['Museum Collection'],
    },
    {
      title: 'Saraswathi Mahal Manuscript Library',
      slug: 'saraswathi-mahal-library',
      subtitle: 'Centuries-old repository of palm-leaf and paper manuscripts',
      categorySlug: 'manuscripts',
      heritageType: 'DOCUMENTARY',
      historicalPeriod: '16th–19th Century CE',
      eraYearStart: 1535,
      eraYearEnd: 1832,
      unescoStatus: false,
      isFeatured: true,
      popularityScore: 86,
      viewCount: 680,
      coverImageUrl: '/images/ancient-manuscript.jpg',
      shortDescription: 'Historic royal library preserving over 49,000 palm-leaf and paper manuscripts in Sanskrit, Tamil, Marathi, Telugu, and Persian.',
      detailedDescription: 'Established by the Nayaka kings of Thanjavur and vastly expanded by the polymath Maratha ruler Serfoji II, the Saraswathi Mahal Library guards foundational texts spanning medicine, astronomy, musicology, philosophy, veterinary science, and illustrated botanical atlases.',
      historicalBackground: 'Serfoji II dispatched scholars across India to collect rare codices, established a Devanagari printing press, and introduced scientific preservation methods that endure today.',
      culturalSignificance: 'Vital scholarly bridge across linguistic regions of peninsular India, safeguarding rare palm-leaf treatises unavailable elsewhere.',
      referencesText: 'Thanjavur Maharaja Serfoji’s Saraswathi Mahal Library Catalog; National Mission for Manuscripts.',
      location: { city: 'Thanjavur', district: 'Thanjavur', state: 'Tamil Nadu', country: 'India', region: 'Kaveri Delta', latitude: 10.7905, longitude: 79.1378 },
      tags: ['Epigraphy', 'Museum Collection'],
    },
    {
      title: 'Pattadakal Temple Complex',
      slug: 'pattadakal-temple-complex',
      subtitle: 'Experimental Chalukyan synthesis of northern and southern styles',
      categorySlug: 'temples-and-architecture',
      heritageType: 'TANGIBLE',
      historicalPeriod: '7th–8th Century CE',
      eraYearStart: 690,
      eraYearEnd: 750,
      unescoStatus: true,
      isFeatured: false,
      popularityScore: 87,
      viewCount: 590,
      coverImageUrl: '/images/temple-architecture.jpg',
      shortDescription: 'Riverside Chalukya coronation sanctuary uniting Nagara curvilinear towers and Dravidian stepped vimanas in one precinct.',
      detailedDescription: 'Situated along the Malaprabha River in northern Karnataka, Pattadakal served as the royal coronation center of the Badami Chalukyas. Its nine Hindu temples and one Jain sanctuary showcase harmonious experimentation combining North and South Indian architectural vocabularies.',
      historicalBackground: 'Queen Lokamahadevi commissioned the grand Virupaksha Temple circa 740 CE to celebrate her husband King Vikramaditya II’s victories over the Pallavas of Kanchipuram.',
      culturalSignificance: 'Marks a pivotal crossroads in Indian architectural history where artisans signed their sculptural works with name inscriptions.',
      referencesText: 'UNESCO Ref. 239; ASI Dharwad Circle.',
      location: { city: 'Pattadakal', district: 'Bagalkot', state: 'Karnataka', country: 'India', region: 'North Karnataka', latitude: 15.9499, longitude: 75.8168 },
      tags: ['UNESCO World Heritage', 'Dravidian Style', 'Epigraphy'],
    },
    {
      title: 'Rani ki Vav Stepwell',
      slug: 'rani-ki-vav-patan',
      subtitle: 'Inverted subterranean temple celebrating water architecture',
      categorySlug: 'historical-monuments',
      heritageType: 'TANGIBLE',
      historicalPeriod: '11th Century CE',
      eraYearStart: 1063,
      eraYearEnd: 1075,
      unescoStatus: true,
      isFeatured: false,
      popularityScore: 85,
      viewCount: 560,
      coverImageUrl: '/images/jaipur-palace.jpg',
      shortDescription: 'Seven-tiered sandstone stepwell descending into the earth, adorned with over 500 sculptural deities celebrating sacred water.',
      detailedDescription: 'Commissioned along the banks of the ancient Saraswati River in Patan, Rani ki Vav reverses traditional temple geometry—descending seven colonnaded levels beneath ground level into a cooling reservoir surrounded by Maru-Gurjara stone relief.',
      historicalBackground: 'Built by Queen Udayamati in memory of Chaulukya King Bhima I, the stepwell was buried under silt for centuries before careful excavation restored its intricate carvings.',
      culturalSignificance: 'Demonstrates sophisticated ancient Indian hydraulic management and reverence for groundwater conservation.',
      referencesText: 'UNESCO Ref. 922; ASI Vadodara Circle.',
      location: { city: 'Patan', district: 'Patan', state: 'Gujarat', country: 'India', region: 'North Gujarat', latitude: 23.8589, longitude: 72.1014 },
      tags: ['UNESCO World Heritage', 'Stepwells'],
    },
    {
      title: 'Victoria Memorial Hall',
      slug: 'victoria-memorial-kolkata',
      subtitle: 'White Makrana marble museum and Bengal cultural archive',
      categorySlug: 'museums',
      heritageType: 'TANGIBLE',
      historicalPeriod: '20th Century CE',
      eraYearStart: 1906,
      eraYearEnd: 1921,
      unescoStatus: false,
      isFeatured: false,
      popularityScore: 82,
      viewCount: 510,
      coverImageUrl: '/images/taj-mahal.jpg',
      shortDescription: 'Monumental marble museum set in landscaped Maidan gardens preserving paintings, rare maps, and colonial-era Bengal archives.',
      detailedDescription: 'Designed by William Emerson blending Indo-Saracenic domes with classical proportions, the Victoria Memorial houses 25 galleries containing Bengal School works, historical lithographs, rare manuscripts, and portraits documenting Kolkata’s transformation.',
      historicalBackground: 'Opened to the public in 1921, the building was constructed using Makrana marble transported from Rajasthan and framed by extensive botanical gardens.',
      culturalSignificance: 'Key museum institution in eastern India preserving artistic and documentary records from the 18th to 20th centuries.',
      referencesText: 'Victoria Memorial Hall Archive Catalogue.',
      location: { city: 'Kolkata', district: 'Kolkata', state: 'West Bengal', country: 'India', region: 'Bengal', latitude: 22.5448, longitude: 88.3426 },
      tags: ['Museum Collection'],
    },
    {
      title: 'Mysuru Channapatna & Bidriware Crafts',
      slug: 'channapatna-bidriware-crafts',
      subtitle: 'GI-tagged lacquerware and silver-inlaid metalwork lineages',
      categorySlug: 'traditional-arts-and-crafts',
      heritageType: 'INTANGIBLE',
      historicalPeriod: '14th Century CE – Present',
      eraYearStart: 1400,
      eraYearEnd: 2026,
      unescoStatus: false,
      isFeatured: false,
      popularityScore: 80,
      viewCount: 470,
      coverImageUrl: '/images/ancient-manuscript.jpg',
      shortDescription: 'Living artisanal traditions combining vegetable-dyed turned woodcraft and zinc-copper alloy blackened with Bidar fort soil.',
      detailedDescription: 'Karnataka hosts globally renowned craft guilds carrying Geographical Indication (GI) heritage status. From Bidriware’s stark silver damascene contrast against matte blackened metal to Channapatna’s eco-friendly lacquer toys, these lineages sustain rural creative economies.',
      historicalBackground: 'Bidriware evolved under the Bahmani Sultanate in the 14th century through Persian and Deccan metallurgical exchange, while Channapatna lacquerware flourished with royal patronage under Tipu Sultan and the Wadiyars.',
      culturalSignificance: 'Safeguards sustainable craft ecology, non-toxic natural pigments, and intergenerational artisanal apprenticeship.',
      referencesText: 'Geographical Indications Registry of India; Karnataka State Handicrafts Development Corporation.',
      location: { city: 'Bidar', district: 'Bidar', state: 'Karnataka', country: 'India', region: 'Kalyana Karnataka', latitude: 17.9104, longitude: 77.5199 },
      tags: ['Living Tradition', 'Karnatic Heritage'],
    },
  ];

  const createdHeritageMap = new Map<string, string>();
  for (const h of heritageItems) {
    const categoryId = categoryMap.get(h.categorySlug)!;
    const record = await prisma.heritageItem.upsert({
      where: { slug: h.slug },
      create: {
        title: h.title,
        slug: h.slug,
        subtitle: h.subtitle,
        shortDescription: h.shortDescription,
        detailedDescription: h.detailedDescription,
        historicalBackground: h.historicalBackground,
        culturalSignificance: h.culturalSignificance,
        architecturalInfo: h.architecturalInfo || null,
        heritageType: h.heritageType,
        historicalPeriod: h.historicalPeriod,
        eraYearStart: h.eraYearStart,
        eraYearEnd: h.eraYearEnd,
        unescoStatus: h.unescoStatus,
        coverImageUrl: h.coverImageUrl,
        referencesText: h.referencesText,
        contributorName: 'Dharohar Curatorial Team (Demo Seed)',
        status: 'PUBLISHED',
        isFeatured: h.isFeatured,
        isDemoData: true,
        viewCount: h.viewCount,
        popularityScore: h.popularityScore,
        categoryId,
        authorId: adminUser.id,
        publishedAt: new Date(),
        location: {
          create: h.location,
        },
        images: {
          create: [
            {
              imageUrl: h.coverImageUrl,
              altText: `${h.title} exterior architectural view`,
              caption: `${h.title} — Demonstration archival photograph`,
              attribution: 'Dharohar Editorial Collection',
              sortOrder: 0,
            },
          ],
        },
        timelines: h.timelines
          ? {
              create: h.timelines.map((t, idx) => ({
                ...t,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
      update: {},
    });
    createdHeritageMap.set(h.slug, record.id);

    for (const tagName of h.tags || []) {
      const tagId = tagMap.get(tagName);
      if (tagId) {
        await prisma.heritageTag.upsert({
          where: { heritageItemId_tagId: { heritageItemId: record.id, tagId } },
          create: { heritageItemId: record.id, tagId },
          update: {},
        });
      }
    }
  }

  // 6. Reviewed Kannada & Hindi Translations (sample for featured items)
  const hampiId = createdHeritageMap.get('hampi-group-of-monuments');
  const mysoreId = createdHeritageMap.get('mysore-palace-amba-vilas');
  const tajId = createdHeritageMap.get('taj-mahal-agra');
  const translations = [
    ...(hampiId
      ? [
          { languageCode: 'kn', entityType: 'HERITAGE_ITEM', entityId: hampiId, fieldName: 'title', value: 'ಹಂಪಿ — ಸ್ಮಾರಕಗಳ ಸಮೂಹ', isReviewed: true, reviewedNote: 'Reviewed by Kannada editorial lead (Demo)' },
          { languageCode: 'hi', entityType: 'HERITAGE_ITEM', entityId: hampiId, fieldName: 'title', value: 'हम्पी — स्मारक समूह', isReviewed: true, reviewedNote: 'Reviewed by Hindi editorial lead (Demo)' },
        ]
      : []),
    ...(mysoreId
      ? [
          { languageCode: 'kn', entityType: 'HERITAGE_ITEM', entityId: mysoreId, fieldName: 'title', value: 'ಮೈಸೂರು ಅರಮನೆ (ಅಂಬಾ ವಿಲಾಸ)', isReviewed: true, reviewedNote: 'Reviewed demo translation' },
          { languageCode: 'hi', entityType: 'HERITAGE_ITEM', entityId: mysoreId, fieldName: 'title', value: 'मैसूर पैलेस (अंबा विलास)', isReviewed: true, reviewedNote: 'Reviewed demo translation' },
        ]
      : []),
    ...(tajId
      ? [
          { languageCode: 'hi', entityType: 'HERITAGE_ITEM', entityId: tajId, fieldName: 'title', value: 'ताज महल, आगरा', isReviewed: true, reviewedNote: 'Reviewed demo translation' },
          { languageCode: 'kn', entityType: 'HERITAGE_ITEM', entityId: tajId, fieldName: 'title', value: 'ತಾಜ್ ಮಹಲ್, ಆಗ್ರಾ', isReviewed: true, reviewedNote: 'Reviewed demo translation' },
        ]
      : []),
  ];
  for (const tr of translations) {
    await prisma.translation.upsert({
      where: {
        languageCode_entityType_entityId_fieldName: {
          languageCode: tr.languageCode,
          entityType: tr.entityType,
          entityId: tr.entityId,
          fieldName: tr.fieldName,
        },
      },
      create: tr,
      update: tr,
    });
  }

  // 7. Cultural Stories & Traditions (10 rich stories including 5 festivals)
  const stories = [
    {
      title: 'Mysuru Dasara — Nada Habba',
      slug: 'mysuru-dasara-festival',
      storyType: 'FESTIVAL',
      summary: 'Ten-day royal autumn pageant culminating in the grand Jumboo Savari procession from Mysore Palace.',
      content: 'Observed as Karnataka’s state festival since the 17th century, Mysuru Dasara celebrates the triumph of Goddess Chamundeshwari over Mahishasura. The palace glows with nearly 100,000 bulbs, classical musicians perform across heritage pavilions, and cultural tableaux showcase regional folk traditions.',
      culturalBackground: 'Inherited by Raja Wadiyar I from the Vijayanagara Mahanavami celebrations, Dasara fuses devotional worship, martial heritage, Doll displays (Gombe Habba), and public arts patronage.',
      historicalImportance: 'Preserves over four centuries of continuous civic ritual uniting urban and rural performers.',
      region: 'Old Mysore',
      state: 'Karnataka',
      seasonOrMonth: 'September – October',
      coverImageUrl: '/images/mysore-palace.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: true,
    },
    {
      title: 'Onam — Harvest Symphony of Kerala',
      slug: 'onam-harvest-festival-kerala',
      storyType: 'FESTIVAL',
      summary: 'Ten-day agrarian harvest celebration marked by floral pookkalam carpets, Vallam Kali boat races, and Onasadya feasts.',
      content: 'Transcending religious communities across Kerala, Onam honors the mythic return of benevolent King Mahabali. Courtyards bloom with concentric floral mandalas, backwaters echo with rhythmic oar songs during snake boat races, and families gather around banana-leaf feasts featuring more than 24 vegetarian dishes.',
      culturalBackground: 'Rooted in Sangam-era harvest thanksgiving and Malayalam agricultural calendars.',
      historicalImportance: 'Safeguards indigenous botanical knowledge, culinary biodiversity, and cooperative boat-building traditions.',
      region: 'Malabar & Travancore',
      state: 'Kerala',
      seasonOrMonth: 'August – September',
      coverImageUrl: '/images/temple-architecture.jpg',
      contributorName: 'Meera Nair (Demo)',
      isFeatured: true,
    },
    {
      title: 'Pongal — Gratitude to Sun and Soil',
      slug: 'pongal-tamil-nadu',
      storyType: 'FESTIVAL',
      summary: 'Four-day Tamil harvest thanksgiving honoring Surya, cattle, and the seasonal abundance of the Kaveri delta.',
      content: 'Celebrated in mid-January, Pongal derives its name from the overflowing clay pot of freshly harvested rice, milk, and jaggery boiled in morning sunlight. Intricate rice-flour kolam designs grace thresholds while Mattu Pongal honors agricultural cattle.',
      culturalBackground: 'Traces back over 2,000 years to Sangam literature describing agrarian rituals in Tamilakam.',
      historicalImportance: 'Links ecological awareness, vernacular geometric art, and rural solidarity.',
      region: 'Kaveri Delta',
      state: 'Tamil Nadu',
      seasonOrMonth: 'January',
      coverImageUrl: '/images/temple-architecture.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: false,
    },
    {
      title: 'Pushkar Camel Fair & Desert Ballads',
      slug: 'pushkar-fair-rajasthan',
      storyType: 'FESTIVAL',
      summary: 'Historic annual gathering along Rajasthan’s sacred Pushkar Lake uniting pastoral trade, folk music, and desert craft.',
      content: 'Every Kartik Purnima, pastoral communities travel across the Aravalli sands to Pushkar for livestock trading, folk concerts featuring Manganiyar and Langa musicians, puppetry, and evening lamp ceremonies along the bathing ghats.',
      culturalBackground: 'Intertwines sacred lake pilgrimage with ancient desert caravan economies.',
      historicalImportance: 'Sustains traditional desert textile embroidery, silver jewelry, and acoustic balladeering.',
      region: 'Marwar / Ajmer',
      state: 'Rajasthan',
      seasonOrMonth: 'October – November',
      coverImageUrl: '/images/jaipur-palace.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: false,
    },
    {
      title: 'Durga Puja — Living Art of Bengal',
      slug: 'durga-puja-kolkata',
      storyType: 'FESTIVAL',
      summary: 'UNESCO-recognized autumn festival transforming Kolkata into an open-air gallery of clay sculpture, architecture, and dhak rhythm.',
      content: 'Crafted from Ganges alluvial clay in workshops like Kumartuli, monumental goddess ensembles anchor community pandals that reimagine classical temples, literature, and contemporary design.',
      culturalBackground: 'Evolved from 18th-century aristocratic courtyard worship to vibrant neighborhood sarbojanin celebrations.',
      historicalImportance: 'Inscribed on UNESCO’s Representative List of Intangible Cultural Heritage in 2021.',
      region: 'Bengal',
      state: 'West Bengal',
      seasonOrMonth: 'September – October',
      coverImageUrl: '/images/taj-mahal.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: false,
    },
    {
      title: 'Yakshagana Tala-Maddale & Oral Improvisation',
      slug: 'yakshagana-tala-maddale',
      storyType: 'ORAL_TRADITION',
      summary: 'Unmasked scholarly cousin of Yakshagana combining classical music with razor-sharp philosophical debate.',
      content: 'Seated in a semi-circle around the Bhagavata singer, arthadharis weave spontaneous monologues drawing on Sanskrit epics, jurisprudence, and contemporary ethics without costumes or stage choreography.',
      culturalBackground: 'Flourished during monsoon months across coastal Karnataka temples and ancestral homes when outdoor performances paused.',
      historicalImportance: 'Preserves classical Kannada rhetorical mastery and extemporaneous literary performance.',
      region: 'Karavali & Malenadu',
      state: 'Karnataka',
      seasonOrMonth: 'June – August',
      coverImageUrl: '/images/yakshagana-art.jpg',
      contributorName: 'Raghavendra Kulkarni (Demo)',
      isFeatured: true,
    },
    {
      title: 'Kathakali — Story Play of Malabar',
      slug: 'kathakali-story-play',
      storyType: 'FOLK_DANCE',
      summary: 'Highly codified classical dance-drama uniting natural mineral makeup, expressive eye choreography, and dramatic percussion.',
      content: 'Through 24 fundamental hand mudras and intricate facial expression training, Kathakali artists transform into mythic kings, sages, and forest spirits accompanied by chenda, maddalam, and sopana singing.',
      culturalBackground: 'Emerges in 17th-century Kerala from Koodiyattam, Krishnanattam, and Kalaripayattu martial movements.',
      historicalImportance: 'Represents one of the most technically demanding theatrical languages in world culture.',
      region: 'Central Kerala',
      state: 'Kerala',
      coverImageUrl: '/images/yakshagana-art.jpg',
      contributorName: 'Meera Nair (Demo)',
      isFeatured: false,
    },
    {
      title: 'Baul Mystic Songs of Bengal',
      slug: 'baul-music-tradition',
      storyType: 'MUSIC',
      summary: 'Wandering minstrel philosophy sung with ektara and dotara across rural Bengal’s red-earth lanes.',
      content: 'Drawing simultaneously on Bhakti, Sufi, and Tantric humanism, Baul singers celebrate the divine dwelling within ordinary humanity through poetic metaphor and hypnotic single-string resonance.',
      culturalBackground: 'Transmitted orally from guru to disciple without rigid institutional borders.',
      historicalImportance: 'UNESCO Intangible Cultural Heritage shaping modern Bengali poetry including Rabindranath Tagore.',
      region: 'Birbhum & Nadia',
      state: 'West Bengal',
      coverImageUrl: '/images/ancient-manuscript.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: false,
    },
    {
      title: 'Udupi Temple Kitchen Heritage',
      slug: 'udupi-culinary-heritage',
      storyType: 'RECIPE',
      summary: 'Seasonal sattvic culinary philosophy rooted in eight historic mathas and indigenous coastal crops.',
      content: 'Developed over centuries inside temple kitchens feeding thousands daily, Udupi cuisine pairs fresh coconut, local heirloom rice, jackfruit, kokum, and tempered spice blends in balanced seasonal menus without onion or garlic.',
      culturalBackground: 'Institutionalized under Sri Madhvacharya’s 13th-century Ashta Mathas in Udupi.',
      historicalImportance: 'One of South Asia’s most influential vegetarian culinary lineages.',
      region: 'Coastal Karnataka',
      state: 'Karnataka',
      coverImageUrl: '/images/temple-architecture.jpg',
      contributorName: 'Dharohar Editorial (Demo)',
      isFeatured: false,
    },
    {
      title: 'Ilkal & Kasuti Embroidery Lineages',
      slug: 'ilkal-kasuti-handloom',
      storyType: 'HANDICRAFT',
      summary: 'Counted-thread geometric embroidery and interlock-weft silk sarees crafted by women artisans of North Karnataka.',
      content: 'Inspired by temple gopurams, lotus medallions, and ceremonial chariots, Kasuti stitches mirror identically on both sides of the handwoven Ilkal textile without knots.',
      culturalBackground: 'Practiced across Dharwad, Bagalkot, and Gadag districts since the Chalukyan era.',
      historicalImportance: 'Preserves living mathematical weaving patterns and women-led rural craft collectives.',
      region: 'North Karnataka',
      state: 'Karnataka',
      coverImageUrl: '/images/ancient-manuscript.jpg',
      contributorName: 'Raghavendra Kulkarni (Demo)',
      isFeatured: false,
    },
  ];

  for (const s of stories) {
    await prisma.culturalStory.upsert({
      where: { slug: s.slug },
      create: {
        ...s,
        country: 'India',
        status: 'PUBLISHED',
        isDemoData: true,
        viewCount: 200 + Math.floor(Math.random() * 450),
        authorId: adminUser.id,
      },
      update: {},
    });
  }

  // 8. Digital Archive Resources (10 rich items)
  const archiveItems = [
    {
      title: 'Palm-Leaf Treatise on Vijayanagara Temple Astronomy',
      slug: 'palm-leaf-vijayanagara-astronomy',
      description: 'Digitized demonstration folio showcasing traditional incised palm-leaf binding, Grantha numerals, and solar calendar calculations.',
      resourceType: 'MANUSCRIPT',
      fileUrl: '/images/ancient-manuscript.jpg',
      thumbnailUrl: '/images/ancient-manuscript.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 924223,
      historicalDate: 'c. 16th Century CE',
      state: 'Karnataka',
      location: 'Hampi / Mysuru',
      contributorName: 'Dharohar Archival Seed (Demo)',
      license: 'CC BY-NC-SA 4.0',
      copyrightInfo: 'Demonstration archival preview record.',
      tagsCsv: 'manuscript,astronomy,palm-leaf,karnataka',
      heritageItemId: createdHeritageMap.get('hampi-group-of-monuments') || null,
    },
    {
      title: 'Architectural Elevation — Hampi Stone Chariot Survey',
      slug: 'hampi-stone-chariot-survey-photo',
      description: 'High-resolution architectural dawn photograph documenting granite colonnade alignment and carved shrine proportions at Vittala complex.',
      resourceType: 'PHOTOGRAPH',
      fileUrl: '/images/hero-hampi.jpg',
      thumbnailUrl: '/images/hero-hampi.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 827558,
      historicalDate: '15th Century Site (Contemporary Survey)',
      state: 'Karnataka',
      location: 'Hampi',
      contributorName: 'Dharohar Survey Team (Demo)',
      license: 'CC BY 4.0',
      tagsCsv: 'hampi,architecture,granite,unesco',
      heritageItemId: createdHeritageMap.get('hampi-group-of-monuments') || null,
    },
    {
      title: 'Amba Vilas Twilight Illumination Plate',
      slug: 'mysore-palace-illumination-plate',
      description: 'Documentary twilight plate capturing Indo-Saracenic facade geometry and courtyard reflection during evening illumination.',
      resourceType: 'PHOTOGRAPH',
      fileUrl: '/images/mysore-palace.jpg',
      thumbnailUrl: '/images/mysore-palace.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 730229,
      historicalDate: '1912 Structure (Contemporary Plate)',
      state: 'Karnataka',
      location: 'Mysuru',
      contributorName: 'Raghavendra Kulkarni (Demo)',
      license: 'CC BY-NC 4.0',
      tagsCsv: 'mysuru,palace,indo-saracenic,dasara',
      heritageItemId: createdHeritageMap.get('mysore-palace-amba-vilas') || null,
    },
    {
      title: 'Chola Vimana Sculptural Relief Reference Sheet',
      slug: 'chola-vimana-relief-sheet',
      description: 'Low-angle architectural reference recording multi-tiered gopuram iconography and dry-masonry granite joints.',
      resourceType: 'ARTWORK',
      fileUrl: '/images/temple-architecture.jpg',
      thumbnailUrl: '/images/temple-architecture.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 771425,
      historicalDate: '11th Century CE Monument',
      state: 'Tamil Nadu',
      location: 'Thanjavur',
      contributorName: 'Dharohar Epigraphy Desk (Demo)',
      license: 'CC BY-SA 4.0',
      tagsCsv: 'chola,gopuram,dravidian,sculpture',
      heritageItemId: createdHeritageMap.get('brihadeeswarar-temple-thanjavur') || null,
    },
    {
      title: 'Deccan Rock-Cut Verandah Lighting Study',
      slug: 'deccan-rock-cut-verandah-study',
      description: 'Study of natural sunlight penetration and monolithic colonnade excavation techniques in basalt cliff sanctuaries.',
      resourceType: 'DOCUMENT',
      fileUrl: '/images/rock-caves.jpg',
      thumbnailUrl: '/images/rock-caves.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 680000,
      historicalDate: '5th Century CE Site',
      state: 'Maharashtra',
      location: 'Ajanta & Ellora',
      contributorName: 'Dr. Ananya Deshmukh (Demo)',
      license: 'CC BY-NC-SA 4.0',
      tagsCsv: 'ajanta,ellora,basalt,rock-cut',
      heritageItemId: createdHeritageMap.get('ajanta-caves') || null,
    },
    {
      title: 'Yakshagana Headgear & Costume Documentation',
      slug: 'yakshagana-costume-documentation',
      description: 'Color and craft documentation of traditional gilded kirita crown, chest ornaments, and natural facial makeup patterns.',
      resourceType: 'ORAL_HISTORY',
      fileUrl: '/images/yakshagana-art.jpg',
      thumbnailUrl: '/images/yakshagana-art.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 710000,
      historicalDate: 'Living Tradition (Recorded 2025)',
      state: 'Karnataka',
      location: 'Udupi',
      contributorName: 'Raghavendra Kulkarni (Demo)',
      license: 'CC BY-NC 4.0',
      tagsCsv: 'yakshagana,costume,folk-art,karavali',
      heritageItemId: createdHeritageMap.get('yakshagana-bayalata') || null,
    },
    {
      title: 'Jaipur Walled City Courtyard Geometry Plate',
      slug: 'jaipur-courtyard-geometry-plate',
      description: 'Documentation of Shilpa Shastra courtyard proportioning and carved sandstone jharokha lattices.',
      resourceType: 'MAP',
      fileUrl: '/images/jaipur-palace.jpg',
      thumbnailUrl: '/images/jaipur-palace.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 695000,
      historicalDate: '1727 CE Plan',
      state: 'Rajasthan',
      location: 'Jaipur',
      contributorName: 'Dharohar Cartography Archive (Demo)',
      license: 'CC BY 4.0',
      tagsCsv: 'jaipur,urban-plan,shilpa-shastra,rajput',
      heritageItemId: createdHeritageMap.get('jaipur-city-palace') || null,
    },
    {
      title: 'Symmetry & Water Engineering of the Taj Charbagh',
      slug: 'taj-charbagh-research-paper',
      description: 'Comparative summary documenting Persianate garden hydraulics, plinth inclination, and marble acoustics at Agra.',
      resourceType: 'RESEARCH_PAPER',
      fileUrl: '/images/taj-mahal.jpg',
      thumbnailUrl: '/images/taj-mahal.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 650000,
      historicalDate: '1632–1653 CE Study',
      state: 'Uttar Pradesh',
      location: 'Agra',
      contributorName: 'Dr. Ananya Deshmukh (Demo)',
      license: 'CC BY-NC 4.0',
      tagsCsv: 'mughal,charbagh,hydraulics,agra',
      heritageItemId: createdHeritageMap.get('taj-mahal-agra') || null,
    },
    {
      title: 'Field Notes: Coastal Karnataka Temple Percussion Rhythms',
      slug: 'coastal-karnataka-percussion-folk-song',
      description: 'Archived notation notes cataloging Chende and Maddale rhythmic cycles accompanying classical Yakshagana entrances.',
      resourceType: 'FOLK_SONG',
      fileUrl: '/images/yakshagana-art.jpg',
      thumbnailUrl: '/images/yakshagana-art.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 420000,
      historicalDate: '2024 Field Session',
      state: 'Karnataka',
      location: 'Dakshina Kannada',
      contributorName: 'Raghavendra Kulkarni (Demo)',
      license: 'CC BY-NC-SA 4.0',
      tagsCsv: 'folk-music,percussion,chende,oral',
    },
    {
      title: 'Historical Audio Lecture Notes: Deccan Hydraulic Systems',
      slug: 'deccan-hydraulic-audio-lecture',
      description: 'Archival seminar transcript and accompanying plates comparing Vijayanagara tanks, Bijapur karez, and Gujarat stepwells.',
      resourceType: 'AUDIO',
      fileUrl: '/images/hero-hampi.jpg',
      thumbnailUrl: '/images/hero-hampi.jpg',
      mimeType: 'image/jpeg',
      fileSizeBytes: 510000,
      historicalDate: '2025 Archival Series',
      state: 'Karnataka',
      location: 'Bengaluru',
      contributorName: 'Dharohar Seminar Series (Demo)',
      license: 'CC BY 4.0',
      tagsCsv: 'hydraulics,stepwells,deccan,lecture',
    },
  ];

  for (const a of archiveItems) {
    await prisma.archiveResource.upsert({
      where: { slug: a.slug },
      create: {
        ...a,
        country: 'India',
        status: 'PUBLISHED',
        isDemoData: true,
        downloadAllowed: true,
        uploadedById: adminUser.id,
      },
      update: {},
    });
  }

  // 9. Sample Contributions (1 pending, 1 approved)
  const existingContribs = await prisma.contribution.count();
  if (existingContribs === 0) {
    await prisma.contribution.createMany({
      data: [
        {
          heritageName: 'Hoysaleswara Temple, Halebidu',
          categorySlug: 'temples-and-architecture',
          location: 'Halebidu',
          state: 'Karnataka',
          country: 'India',
          latitude: 13.2131,
          longitude: 75.9942,
          historicalPeriod: '12th Century CE',
          description: 'Twin-shrined soapstone temple renowned for densely carved horizontal friezes depicting elephants, lions, scrolls, and epic narratives along the outer wall.',
          historicalBackground: 'Constructed under Hoysala King Vishnuvardhana in the early 12th century as the royal capital of Dwarasamudra.',
          culturalSignificance: 'Represents the zenith of Hoysala Vesara stone carving featuring star-shaped jagati platforms and lathe-turned bell pillars.',
          referencesText: 'ASI Hassan Circle; Gerard Foekema — Complete Guide to Hoysala Temples.',
          contributorName: 'Raghavendra Kulkarni',
          mediaUrlsJson: JSON.stringify(['/images/temple-architecture.jpg']),
          status: 'PENDING',
          submitterId: contributorUser.id,
        },
        {
          heritageName: 'Badami Cave Temples',
          categorySlug: 'temples-and-architecture',
          location: 'Badami',
          state: 'Karnataka',
          country: 'India',
          latitude: 15.9149,
          longitude: 75.6768,
          historicalPeriod: '6th Century CE',
          description: 'Four red sandstone rock-cut cave temples carved into the cliff overlooking Agastya Lake.',
          historicalBackground: 'Capital of the Early Western Chalukyas featuring exquisite Nataraja and Trivikrama sculptures.',
          culturalSignificance: 'Foundational blueprint for Deccan rock-cut Hindu and Jain iconography.',
          contributorName: 'Meera Nair',
          mediaUrlsJson: JSON.stringify(['/images/rock-caves.jpg']),
          status: 'APPROVED',
          reviewNotes: 'Verified coordinates and historical chronology against ASI Badami documentation.',
          submitterId: regularUser.id,
          reviewedById: adminUser.id,
          reviewedAt: new Date(),
        },
      ],
    });
  }

  // 10. Sample Bookmark & Notifications
  if (hampiId) {
    await prisma.bookmark.upsert({
      where: { userId_heritageItemId: { userId: regularUser.id, heritageItemId: hampiId } },
      create: { userId: regularUser.id, heritageItemId: hampiId, note: 'Must visit Vittala musical pillars' },
      update: {},
    });
  }

  const notifCount = await prisma.notification.count();
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: adminUser.id,
          title: 'Pending contribution awaiting review',
          message: 'Raghavendra Kulkarni submitted "Hoysaleswara Temple, Halebidu" for editorial approval.',
          type: 'CONTRIBUTION',
          linkUrl: '/admin/contributions',
        },
        {
          userId: contributorUser.id,
          title: 'Submission received',
          message: '"Hoysaleswara Temple, Halebidu" is currently in the editorial review queue.',
          type: 'INFO',
          linkUrl: '/dashboard?tab=contributions',
        },
        {
          userId: regularUser.id,
          title: 'Welcome to Dharohar',
          message: 'Save your favorite monuments, explore the heritage map, and ask the AI assistant about Indian history.',
          type: 'SUCCESS',
          linkUrl: '/discover',
        },
      ],
    });
  }

  // 11. Platform Settings
  const settings = [
    { key: 'platform_name', value: 'Dharohar — Digital Heritage Portal', description: 'Public brand title' },
    { key: 'default_language', value: 'en', description: 'Default portal locale' },
    { key: 'contributions_enabled', value: 'true', description: 'Allow registered users to submit heritage records' },
    { key: 'demo_banner_visible', value: 'true', description: 'Show clear attribution on demonstration seed records' },
  ];
  for (const st of settings) {
    await prisma.platformSetting.upsert({ where: { key: st.key }, create: st, update: {} });
  }

  // 12. Sample View Logs across recent months for analytics charts
  const existingLogs = await prisma.heritageViewLog.count();
  if (existingLogs === 0 && hampiId && mysoreId && tajId) {
    const sampleIds = [hampiId, mysoreId, tajId];
    const logs: Array<{ heritageItemId: string; userId: string | null; viewedAt: Date }> = [];
    const now = new Date();
    for (let m = 5; m >= 0; m--) {
      const count = 8 + (5 - m) * 4;
      for (let i = 0; i < count; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - m, 3 + (i % 20));
        logs.push({
          heritageItemId: sampleIds[i % sampleIds.length],
          userId: i % 3 === 0 ? regularUser.id : null,
          viewedAt: d,
        });
      }
    }
    await prisma.heritageViewLog.createMany({ data: logs });
  }

  console.log('Seed completed successfully!');
  console.log('Demo Accounts:');
  console.log('  Admin       : admin@dharohar.org       / Admin@1234');
  console.log('  Contributor : contributor@dharohar.org / Contrib@1234');
  console.log('  User        : user@dharohar.org        / User@1234');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
