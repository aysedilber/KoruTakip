const threats = [
  { 
    id: 1,
    type: 'animal',
    title: 'Yırtıcı Hayvan',
    description: 'Gece saatlerinde ahıra yakın bölgede yırtıcı hayvan tespit edildi.',
    severity: 'yüksek', // low | medium | high
    latitude: 37.5893,
    longitude: 30.0251,
    distance: 320, // metre
    time: '22:45',
    status: 'active',
  },
  { 
    id: 2,
    type: 'human',
    title: 'Şüpheli Hareket',
    description: 'Ahır çevresinde bilinmeyen bir kişi hareketi algılandı.',
    severity: 'orta',
    latitude: 37.5814,
    longitude: 30.0298,
    distance: 180,
    time: '19:10',
    status: 'active',
  },
  { 
    id: 3,
    type: 'area',
    title: 'Riskli Alan',
    description: 'Çitlerin zayıf olduğu ve hayvan kaçış riski bulunan alan.',
    severity: 'düşük',
    latitude: 37.5780,
    longitude: 30.0190,
    distance: 540,
    time: '',
    status: 'monitoring',
  },
];

export default threats;
