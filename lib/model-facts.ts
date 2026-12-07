import type { ModelKey } from './training-logs'

export type LesionClass = { code: string; name: string; description: string }

// Mirrors backend/config.py CLASS_INFO (in softmax output order).
export const lesionClasses: LesionClass[] = [
  { code: 'AK', name: 'Actinic keratosis', description: 'Rough, scaly patch caused by long-term sun exposure. Considered a pre-cancerous lesion category in the ISIC dataset.' },
  { code: 'BCC', name: 'Basal cell carcinoma', description: 'The most common form of skin cancer in the ISIC taxonomy; usually slow-growing.' },
  { code: 'BKL', name: 'Benign keratosis-like lesion', description: 'Groups seborrheic keratosis, solar lentigo and lichen-planus-like keratosis.' },
  { code: 'DF', name: 'Dermatofibroma', description: 'A common, typically benign fibrous skin nodule.' },
  { code: 'MEL', name: 'Melanoma', description: 'A malignant tumour of melanocytes and the deadliest form of skin cancer in the dataset.' },
  { code: 'NV', name: 'Melanocytic nevus', description: 'A common mole formed by melanocytes; the most frequent category in the training data.' },
  { code: 'SCC', name: 'Squamous cell carcinoma', description: 'A form of skin cancer arising from squamous cells of the epidermis.' },
  { code: 'UNK', name: 'Unknown / other', description: 'Lesions whose 2020 diagnosis had no 2019 equivalent (e.g. cafe-au-lait macule, atypical melanocytic proliferation).' },
  { code: 'VASC', name: 'Vascular lesion', description: 'Lesions of blood vessels such as angiomas, angiokeratomas and pyogenic granulomas.' },
]

export const modelVariants: { key: ModelKey; name: string; backbone: string; inputSize: number; batchSize: number; learningRate: string }[] = [
  { key: 'model2', name: 'Model 2', backbone: 'EfficientNet-B4', inputSize: 380, batchSize: 8, learningRate: '1e-5' },
  { key: 'model10', name: 'Model 10', backbone: 'EfficientNet-B5', inputSize: 448, batchSize: 8, learningRate: '1e-5' },
  { key: 'model16', name: 'Model 16', backbone: 'EfficientNet-B7', inputSize: 380, batchSize: 4, learningRate: '1e-5' },
]

export const sampleImages = [
  'ISIC_0052212.jpg',
  'ISIC_0074542.jpg',
  'ISIC_0015719.jpg',
  'ISIC_0068279.jpg',
  'ISIC_0074268.jpg',
  'ISIC_0074311.jpg',
]
