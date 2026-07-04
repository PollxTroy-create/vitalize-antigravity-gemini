export type Status = "otimo" | "atencao" | "alerta";

export interface ReferenceRange {
  otimo: [number, number];      // [min, max] inclusive
  atencao_low?: [number, number];
  atencao_high?: [number, number];
  // Tudo fora = alerta
}

export interface BodyCompositionInput {
  patient: {
    name: string;
    age: number;
    sex: "M" | "F";
    height_cm: number;
  };
  date: string;
  weight_kg: number;
  fat_mass_kg: number;
  muscle_mass_kg: number;
  water_total_L?: number;
  imc: number;
  pgc: number;
  visceral_fat_level?: number;
  waist_hip_ratio?: number;
  inbody_score?: number;
  tmb_kcal?: number;
}

export interface LabMarker {
  id: string;              
  name: string;            
  value: number;           
  unit: string;            
  lab_reference?: string;  
  status?: Status;
  note?: string;
}

export interface LabInput {
  patient: {
    name: string;
    age: number;
    sex: "M" | "F";
  };
  date: string;            
  lab_name?: string;
  markers: LabMarker[];
}

export interface LabGroup {
  id: string;
  name: string;
  icon: string; // e.g. "heart", "activity"
  summary: string;
  status: Status;
  markers: LabMarker[];
}

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  tag: string;
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  unit: string;
  status: Status;
  note?: string;
}

export interface BodyHistoryPoint {
  date: string; // Ex: "Ago/25"
  peso?: number;
  pgc?: number;
  musculo?: number;
  visceral?: number;
}

export interface AnalysisOutput {
  id: string;
  patient: {
    name: string;
    age: number;
    sex: "M" | "F";
    height_cm: number;
  };
  dates: {
    lab: string;           
    bioimpedance: string;  
  };
  score: {
    value: number;
    max: number;
    source: "InBody";
  };
  summary: {
    headline: string;
    text: string;
    counts: { otimo: number; atencao: number; alerta: number };
  };
  blocks: {
    body: {
      current: Metric[];
      history?: BodyHistoryPoint[];
    };
    lab: {
      groups: LabGroup[];
    };
    action: {
      items: ActionItem[];
    };
    doctor: {
      questions: string[];
    };
  };
  disclaimer: string;
  created_at: string;
}
