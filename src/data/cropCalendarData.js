export const CROP_CALENDAR_SEASONS = [
  {
    season: 'Kharif (Monsoon: June – October)',
    badgeColor: 'bg-leaf-100 text-forest-800',
    crops: [
      {
        crop: 'Paddy (Dhan)',
        sowingWindow: 'Nursery: Late May – June | Transplanting: Late June – July',
        harvestWindow: 'October – November',
        keyMilestones: [
          'Nursery bed preparation & seed treatment with Trichoderma',
          'Transplanting at 21–25 days seedling age',
          'Active tillering & AWD water saving (25–45 DAT)',
          'Panicle initiation & Blast/Blight scouting (55–75 DAT)',
          'Drain field 10–12 days before harvesting at 80% golden panicles',
        ],
      },
      {
        crop: 'Kharif Maize (Upland)',
        sowingWindow: 'June – Mid-July',
        harvestWindow: 'September – October',
        keyMilestones: [
          'Ridge/line sowing on well-drained upland soil',
          'Earthing-up at knee-high stage (25–30 DAS)',
          'Fall Armyworm scouting in central whorl leaves',
        ],
      },
    ],
  },
  {
    season: 'Rabi (Winter: November – April)',
    badgeColor: 'bg-harvest-100 text-forest-900',
    crops: [
      {
        crop: 'Wheat (Gehu)',
        sowingWindow: '10 November – 10 December (Optimal)',
        harvestWindow: 'Late March – Mid April',
        keyMilestones: [
          'Zero-till or timely seedbed sowing with Soil Health Card NPK',
          '1st Critical Irrigation: Crown Root Initiation (20–25 DAS)',
          '2nd Irrigation: Late Tillering / Jointing (40–45 DAS)',
          'Yellow Rust scouting in January–February mornings',
          'Harvest when grain is hard (~12–14% moisture)',
        ],
      },
      {
        crop: 'Potato (Aloo)',
        sowingWindow: 'Late October – November',
        harvestWindow: 'February – March',
        keyMilestones: [
          'Use certified disease-free cut/whole seed tubers',
          'Earthing-up & light ridge irrigation (25–30 DAS)',
          'Foggy weather check for Late Blight symptoms',
          'De-haulm 10 days before digging for thicker skin & storage life',
        ],
      },
      {
        crop: 'Rabi Maize',
        sowingWindow: 'Late October – November',
        harvestWindow: 'April – May',
        keyMilestones: [
          'Basal nutrition + ridge sowing for winter warmth',
          'Critical irrigation at tasseling & silking',
          'Dry cobs thoroughly before selling at Gulabbagh/regional mandis',
        ],
      },
      {
        crop: 'Lentil (Masoor) & Gram (Chana)',
        sowingWindow: 'Mid-October – Mid-November',
        harvestWindow: 'March',
        keyMilestones: [
          'Rhizobium + PSB seed treatment before sowing',
          'Pod borer scouting during flowering and podding',
        ],
      },
    ],
  },
  {
    season: 'Zaid (Summer: March – June)',
    badgeColor: 'bg-forest-100 text-forest-800',
    crops: [
      {
        crop: 'Summer Moong (Green Gram)',
        sowingWindow: 'March – Mid-April (after wheat/potato harvest)',
        harvestWindow: 'Late May – June',
        keyMilestones: [
          'Light pre-sowing irrigation & 60–65 day short-duration seed',
          'Pick mature black pods in 2 pickings before monsoon rains',
          'Incorporate green plant residue to boost soil nitrogen for Kharif paddy',
        ],
      },
    ],
  },
];
