import { ServiceItem } from '../types';

export const SERVICES: ServiceItem[] = [
  {
    id: 'maderoterapia-corporal',
    name: 'Maderoterapia Corporal',
    tagline: 'Remodelación estética y equilibrio neuromuscular',
    description: 'Tratamiento holístico y reductor que utiliza instrumental anatómico de maderas nobles seleccionadas. Estimula la circulación arterial, rompe depósitos de grasa localizada y reafirma el tejido cutáneo respetando la arquitectura natural de la piel.',
    duration: 60,
    price: 1800,
    benefits: [
      'Reducción de adiposidad y celulitis rebelde',
      'Tonificación muscular y efecto remodelador',
      'Activación del retorno venoso y linfático',
      'Descongestión tisular profunda'
    ],
    imageUrl: '/src/assets/images/maderoterapia_corporal_1793749240286.jpg',
    recommendedFor: 'Quienes buscan modelar su silueta de manera orgánica y no invasiva.'
  },
  {
    id: 'maderoterapia-facial',
    name: 'Maderoterapia Facial',
    tagline: 'Lifting biológico natural y luminosidad celular',
    description: 'Protocolo de rejuvenecimiento no invasivo que combina rodillos, copas y palas de madera miniatura con aceites botánicos biocompatibles. Reactiva la síntesis endógena de colágeno y elastina, desinflama bolsas y esculpe los pómulos y el óvalo facial.',
    duration: 45,
    price: 1500,
    benefits: [
      'Efecto tensor inmediato y lifting duradero',
      'Drenaje de líquidos y desinflamación periocular',
      'Aumento de la oxigenación celular y luminosidad',
      'Atenuación de líneas de expresión'
    ],
    imageUrl: '/src/assets/images/maderoterapia_facial_drenaje_1793749241198.jpg',
    recommendedFor: 'Pieles fatigadas, con pérdida de tonicidad o retención de líquido facial.'
  },
  {
    id: 'masaje-descontracturante',
    name: 'Masaje Terapéutico / Descontracturante',
    tagline: 'Liberación de contracturas y dolores crónicos',
    description: 'Terapia manual intensiva de tejido profundo orientada a desarmar nudos miofasciales, contracturas escapulares, cervicalgias y sobrecargas posturales. Aplicamos óleos esenciales calientes de romero y árnica con propiedades analgésicas.',
    duration: 60,
    price: 1700,
    benefits: [
      'Disolución de puntos gatillo y tensión miofascial',
      'Alivio significativo de dolores de cuello y espalda',
      'Mejora de la amplitud articular y postura',
      'Recuperación de la elasticidad muscular'
    ],
    imageUrl: '/src/assets/images/masaje_relajante_aromaterapia_1793749241471.jpg',
    recommendedFor: 'Personas con alta carga de estrés laboral, deportistas y contracturas recurrentes.'
  },
  {
    id: 'masaje-relajante',
    name: 'Masaje Relajante Sensorial',
    tagline: 'Desconexión profunda en cabina aromatizada',
    description: 'Experiencia inmersiva de calma absoluta mediante maniobras envolventes, ritmo acompasado y presión suave en cabina climatizada a la luz tenue de velas, con aceites vegetales tibios de lavanda francesa y azahar silvestre.',
    duration: 60,
    price: 1600,
    benefits: [
      'Disminución inmediata de niveles de cortisol',
      'Inducción a estados de sueño reparador',
      'Calma del sistema nervioso simpático',
      'Nutrición e hidratación profunda de la piel'
    ],
    imageUrl: '/src/assets/images/hero_ayre_sanctuary_1793749238532.jpg',
    recommendedFor: 'Momentos de agotamiento mental, sobreestimulación sensorial y estrés.'
  },
  {
    id: 'drenaje-linfatico',
    name: 'Drenaje Linfático Manual',
    tagline: 'Desintoxicación y sensación de ligereza absoluta',
    description: 'Maniobras rítmicas de bombeo muy sutiles siguiendo el mapa de ganglios linfáticos (Método Vodder). Facilita la evacuación de toxinas, alivia edemas, pesadez en piernas y optimiza la respuesta inmunológica del organismo.',
    duration: 60,
    price: 1650,
    benefits: [
      'Eliminación de edemas y retención de líquidos',
      'Sensación inmediata de piernas ligeras y descansadas',
      'Apoyo pre y post-quirúrgico seguro',
      'Depuración del sistema inmunitario y linfático'
    ],
    imageUrl: '/src/assets/images/maderoterapia_facial_drenaje_1793749241198.jpg',
    recommendedFor: 'Retención hídrica, piernas cansadas, postoperatorios o inflamación general.'
  },
  {
    id: 'reflexologia-podal',
    name: 'Reflexología Podal Integral',
    tagline: 'Equilibrio holístico a través de las terminaciones reflejas',
    description: 'Presión digitopuntual milimétrica en zonas reflejas de la planta y dorso de los pies conectadas con cada órgano y glándula corporal. Desbloquea canales bioenergéticos y promueve la autorregulación natural.',
    duration: 45,
    price: 1400,
    benefits: [
      'Estimulación de la capacidad auto-curativa del cuerpo',
      'Mejora de la digestión y descongestión visceral',
      'Alivio de la pesadez podal y fascitis',
      'Sensación de armonía integral y bienestar'
    ],
    imageUrl: '/src/assets/images/masaje_relajante_aromaterapia_1793749241471.jpg',
    recommendedFor: 'Quienes deseen armonizar su energía interna y tratar desequilibrios funcionales.'
  }
];
