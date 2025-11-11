export enum ScanType {
  OCT = 'OCT (Optical Coherence Tomography)',
  VisualField = 'Visual Field',
  ONH = 'ONH (Optic Nerve Head)',
  Orbscan = 'Orbscan',
  Pentacam = 'Pentacam',
  Fundus = 'Fundus Photography',
  Other = 'Other',
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
