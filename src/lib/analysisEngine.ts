import type { Status, ReferenceRange, LabInput, AnalysisOutput, LabMarker } from "./types";

export function classify(value: number, ranges: ReferenceRange): Status {
  if (value >= ranges.otimo[0] && value <= ranges.otimo[1]) return "otimo";
  if (ranges.atencao_low && value >= ranges.atencao_low[0] && value <= ranges.atencao_low[1]) return "atencao";
  if (ranges.atencao_high && value >= ranges.atencao_high[0] && value <= ranges.atencao_high[1]) return "atencao";
  return "alerta";
}

// Basic lab reference ranges for adult male
const LAB_RANGES: Record<string, ReferenceRange> = {
  glicose: { otimo: [70, 99], atencao_high: [100, 125] }, // >125 alerta
  hba1c: { otimo: [0, 5.6], atencao_high: [5.7, 6.4] },
  colesterol_total: { otimo: [0, 189], atencao_high: [190, 239] },
  hdl: { otimo: [41, 999], atencao_low: [35, 40] },
  ldl: { otimo: [0, 99], atencao_high: [100, 159] },
  triglicerideos: { otimo: [0, 149], atencao_high: [150, 199] },
};

export function classifyLabMarker(marker: LabMarker): LabMarker {
  if (LAB_RANGES[marker.id]) {
    marker.status = classify(marker.value, LAB_RANGES[marker.id]);
  } else {
    // Default to atencao if unknown to force manual review
    marker.status = "atencao";
  }
  return marker;
}

export function classifyLabMetrics(lab: LabInput): LabInput {
  lab.markers = lab.markers.map(classifyLabMarker);
  return lab;
}

// Basic Mock Generator for testing the UI
export function generateMockAnalysis(): AnalysisOutput {
  return {
    id: "mock-1",
    patient: {
      name: "Fabio José Nascimento Motta",
      age: 46,
      sex: "M",
      height_cm: 172,
    },
    dates: {
      lab: "2026-06-25",
      bioimpedance: "2026-06-17",
    },
    score: {
      value: 75,
      max: 100,
      source: "InBody",
    },
    summary: {
      headline: "Você está no caminho certo.",
      text: "Seus exames mostram um bom controle metabólico. O percentual de gordura e o peso tiveram quedas consistentes, embora o perfil lipídico necessite acompanhamento.",
      counts: { otimo: 45, atencao: 5, alerta: 1 },
    },
    blocks: {
      body: {
        current: [
          { id: "peso", label: "Peso", value: 101.7, unit: "kg", status: "atencao", note: "Caiu 14,1 kg (ótimo)." },
          { id: "imc", label: "IMC", value: 34.4, unit: "kg/m²", status: "alerta", note: "IMC superestima o risco devido à massa muscular alta." },
          { id: "pgc", label: "Percentual de Gordura", value: 29.5, unit: "%", status: "alerta" },
          { id: "visceral", label: "Gordura Visceral", value: 16, unit: "Nível", status: "alerta" },
          { id: "musculo", label: "Massa Muscular", value: 41.2, unit: "kg", status: "otimo", note: "Acima da referência. Proteja este músculo." }
        ]
      },
      lab: {
        groups: [
          {
            id: "acucar",
            name: "Metabolismo do Açúcar",
            icon: "Droplet",
            summary: "Excelente controle do açúcar. Seu corpo administra muito bem a glicose.",
            status: "otimo",
            markers: [
              { id: "glicose", name: "Glicose em jejum", value: 85, unit: "mg/dL", lab_reference: "70-99", status: "otimo" },
              { id: "hba1c", name: "Hemoglobina Glicada", value: 5.4, unit: "%", lab_reference: "< 5.7", status: "otimo" }
            ]
          },
          {
            id: "coracao",
            name: "Colesterol e Coração",
            icon: "HeartPulse",
            summary: "Perfil cardiovascular bom no geral, mas HDL e LDL merecem atenção.",
            status: "atencao",
            markers: [
              { id: "colesterol_total", name: "Colesterol total", value: 195, unit: "mg/dL", lab_reference: "< 190", status: "atencao", note: "Levemente acima." },
              { id: "hdl", name: "HDL", value: 38, unit: "mg/dL", lab_reference: "> 40", status: "atencao", note: "Levemente baixo — melhora com aeróbico." },
              { id: "ldl", name: "LDL", value: 115, unit: "mg/dL", lab_reference: "< 100", status: "atencao" },
              { id: "triglicerideos", name: "Triglicerídeos", value: 90, unit: "mg/dL", lab_reference: "< 150", status: "otimo" }
            ]
          }
        ]
      },
      action: {
        items: [
          {
            id: "act-1",
            title: "Exercício Aeróbico Regular",
            description: "Caminhada rápida ou corrida 20-30 min/dia para melhorar o HDL e otimizar a perda de gordura.",
            icon: "Activity",
            tag: "Prioridade"
          },
          {
            id: "act-2",
            title: "Manter Treino de Força",
            description: "Continue com musculação para preservar a massa muscular durante a perda de peso.",
            icon: "Dumbbell",
            tag: "Exercício"
          }
        ]
      },
      doctor: {
        questions: [
          "Meu HDL está levemente baixo (38). Além do exercício aeróbico, há alguma estratégia nutricional específica?",
          "Minha gordura visceral ainda está no nível 16, apesar do exame de açúcar estar ótimo. Sugere alguma investigação adicional do fígado?"
        ]
      }
    },
    disclaimer: "Esta análise é informativa e visa melhorar seu estilo de vida. Não substitui avaliação médica. As decisões clínicas devem ser tomadas pelo seu médico.",
    created_at: new Date().toISOString()
  };
}
