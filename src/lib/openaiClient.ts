import OpenAI from "openai";
import type { AnalysisOutput } from "./types";

export async function parseClinicalTextWithAI(text: string, manualBodyData?: any, imagesBase64?: string[]): Promise<AnalysisOutput> {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Chave VITE_OPENAI_API_KEY não configurada no arquivo .env");
  }

  const openai = new OpenAI({
    apiKey,
    dangerouslyAllowBrowser: true, // We are calling from client-side MVP
  });

  const prompt = `
Você é o Vitalize AI, um assistente médico especialista em traduzir resultados de exames de sangue e laudos de bioimpedância para uma linguagem clara e direta para pacientes.

Sua tarefa é ler o texto bruto de PDFs de exames e retornar um objeto JSON perfeitamente estruturado de acordo com a interface TypeScript fornecida abaixo.

<interface>
export type Status = "otimo" | "atencao" | "alerta";

export interface LabMarker {
  id: string;              
  name: string;            
  value: number;           
  unit: string;            
  status: Status;
  note?: string; // Pequena nota explicativa do resultado
}

export interface LabGroup {
  id: string;
  name: string;
  icon: string; // Escolha entre: "heart", "activity", "droplet", "zap"
  summary: string; // Frase resumo sobre esse grupo de exames
  status: Status; // O pior status encontrado nos marcadores deste grupo
  markers: LabMarker[];
}

export interface ActionItem {
  id: string;
  title: string; // ex: "Ajuste na Dieta"
  description: string;
  icon: string; // Escolha entre: "apple", "dumbbell", "sleep", "pill"
  tag: string; // ex: "Nutrição", "Treino"
}

export interface Metric {
  id: string;
  label: string;
  value: number;
  unit: string;
  status: Status;
  note?: string;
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
    lab: string; // Formato YYYY-MM-DD
    bioimpedance: string; 
  };
  score: {
    value: number; // Nota do exame (ex: InBody score 1-100)
    max: number; // 100
    source: "InBody";
  };
  summary: {
    headline: string; // Título motivador ex: "Seu corpo está respondendo bem!"
    text: string; // Resumo geral clínico, 2 a 3 frases
    counts: { otimo: number; atencao: number; alerta: number }; // Contagem dos status dos marcadores
  };
  blocks: {
    body: {
      current: Metric[]; // Métricas como Peso, IMC, PGC, Massa Muscular
    };
    lab: {
      groups: LabGroup[]; // Agrupamento dos exames de sangue lidos
    };
    action: {
      items: ActionItem[]; // Plano de ação prático baseado nos resultados
    };
    doctor: {
      questions: string[]; // 2 a 4 perguntas sugeridas para o médico
    };
  };
  disclaimer: string;
  created_at: string;
}
</interface>

REGRAS CLÍNICAS E DE COMPORTAMENTO:
1. Analise o TEXTO BRUTO abaixo e também as IMAGENS anexadas (se houver). As imagens podem conter exames impressos escaneados ou laudos de balança InBody.
2. Identifique os dados do paciente, datas e todos os exames de sangue contidos nas imagens e no texto. EXTRAIA TODOS OS MARCADORES INDIVIDUAIS (ex: LDL, HDL, Triglicerídeos, Glicemia, etc) com seus valores e unidades. NÃO APENAS RESUMA. Você DEVE preencher o array \`markers\` com cada substância exata lida.
3. Classifique o "status" de CADA marcador baseando-se nos valores de referência clínicos padrão (otimo = dentro do ideal, atencao = próximo do limite, alerta = fora do padrão).
4. Crie grupos coerentes para LabGroup (Ex: "Perfil Lipídico", "Tireoide", "Hemograma"). SE não possuir dados de exames de sangue, retorne \`blocks.lab.groups\` VAZIO (\`[]\`) e não invente exames falsos.
5. REGRA DE BIOIMPEDÂNCIA: Se o usuário enviou "DADOS MANUAIS DE BIOIMPEDÂNCIA" abaixo, priorize-os. Senão, se você identificar uma folha de InBody ou bioimpedância nas IMAGENS anexadas ou no texto, extraia esses dados corporais. Inclua ou estime a "Idade Corporal" (Idade Metabólica) se possível. Formate com labels como "Peso", "IMC", "Massa Muscular", "Idade Corporal". SE houver um gráfico/tabela de "Histórico da Composição Corporal", extraia-os cronologicamente para o array \`blocks.body.history\` usando as datas curtas (ex: "Ago/25", "12/02") contendo \`peso\`, \`pgc\`, \`musculo\` e \`visceral\` se disponíveis. SE não houver dados corporais, retorne o array \`blocks.body.current\` VAZIO (\`[]\`).
6. Preencha TODOS os campos obrigatórios e estruture a resposta EXCLUSIVAMENTE em formato JSON, sem texto adicional. A raiz deve ser um objeto válido para \`AnalysisOutput\`.

DADOS MANUAIS DE BIOIMPEDÂNCIA (Fornecidos pelo usuário):
${manualBodyData ? JSON.stringify(manualBodyData, null, 2) : "Nenhum dado manual fornecido."}

TEXTO BRUTO (Extraído de PDFs):
${text ? text.substring(0, 30000) : "Nenhum texto de PDF extraído."}
  `;

  // Prepara o array de conteúdo multimodal (texto + imagens)
  const contentPayload: any[] = [
    { type: "text", text: prompt }
  ];

  if (imagesBase64 && imagesBase64.length > 0) {
    imagesBase64.forEach(img => {
      contentPayload.push({
        type: "image_url",
        image_url: { url: img }
      });
    });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: contentPayload }],
      response_format: { type: "json_object" },
      temperature: 0.1, // Low temperature for consistent formatting
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("Resposta vazia da OpenAI");
    }

    return JSON.parse(content) as AnalysisOutput;
  } catch (error) {
    console.error("Erro no OpenAI Client:", error);
    throw new Error("Houve um erro ao processar o exame na Inteligência Artificial.");
  }
}
