import { useState } from "react";
import { UploadCloud, FileText, ArrowRight, Activity, ChevronDown, ChevronUp } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "../lib/utils";
import { extractTextFromPDF } from "../lib/pdfReader";
import { parseClinicalTextWithAI } from "../lib/openaiClient";

export function Upload() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("Analisando exames...");
  const [errorMsg, setErrorMsg] = useState("");
  
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };
  
  // Manual body data state
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualData, setManualData] = useState({
    peso: "",
    imc: "",
    gordura: "",
    massaMuscular: "",
    tmb: "",
    gorduraVisceral: "",
    idadeCorporal: ""
  });

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFiles((prev) => [...prev, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setManualData({ ...manualData, [e.target.name]: e.target.value });
  };

  const handleAnalyze = async () => {
    setIsProcessing(true);
    setErrorMsg("");
    
    try {
      let rawText = "";
      let imagesBase64: string[] = [];
      
      const pdfFiles = files.filter(f => f.type === "application/pdf" || f.name.endsWith(".pdf"));
      const imageFiles = files.filter(f => f.type.startsWith("image/"));

      if (pdfFiles.length > 0) {
        setStatusMessage("Lendo documento PDF...");
        // Combine text from all PDFs just in case they uploaded multiple
        for (const pdf of pdfFiles) {
          const text = await extractTextFromPDF(pdf);
          rawText += `\n\n--- PDF: ${pdf.name} ---\n\n` + text;
        }
      } 
      
      if (imageFiles.length > 0) {
        setStatusMessage("Processando imagens...");
        for (const img of imageFiles) {
          const b64 = await fileToBase64(img);
          imagesBase64.push(b64);
        }
      }

      const hasManualData = Object.values(manualData).some(v => v !== "");
      
      if (pdfFiles.length === 0 && imageFiles.length === 0 && !hasManualData) {
        throw new Error("Por favor, envie um PDF, uma Imagem ou preencha os dados manuais.");
      }

      setStatusMessage("Inteligência Artificial analisando os dados...");
      
      // Clean up manual data (remove empty fields)
      const cleanManualData = Object.fromEntries(
        Object.entries(manualData).filter(([_, v]) => v.trim() !== "")
      );
      
      const analysisData = await parseClinicalTextWithAI(
        rawText, 
        hasManualData ? cleanManualData : undefined,
        imagesBase64
      );

      setStatusMessage("Montando seu painel...");
      
      // Navigate to dashboard and pass the parsed data in the router state
      navigate("/dashboard", { state: { analysisData } });
      
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || "Ocorreu um erro desconhecido.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg flex flex-col items-center">
        {/* Logo and Header */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-4 text-primary-foreground">
            <Activity size={28} />
          </div>
          <h1 className="font-display text-[40px] font-semibold text-foreground leading-tight mb-2">
            Vitalize
          </h1>
          <p className="font-sans text-[15px] text-muted-foreground">
            Seu corpo, em português claro. Envie seus exames para começar.
          </p>
        </div>

        {/* Upload Area */}
        <div
          className={cn(
            "w-full rounded-3xl border-2 border-dashed p-10 flex flex-col items-center justify-center transition-all duration-300",
            isDragging
              ? "border-primary bg-primary/5 scale-[1.02]"
              : "border-border/80 hover:border-primary/50 hover:bg-secondary/20",
            files.length > 0 && "bg-secondary/10"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center text-muted-foreground mb-4">
            <UploadCloud size={32} />
          </div>
          <h3 className="font-display text-[20px] font-semibold text-foreground mb-2 text-center">
            Arraste seus arquivos aqui
          </h3>
          <p className="font-sans text-[13px] text-muted-foreground text-center mb-6">
            PDFs ou imagens (InBody, exames de sangue)
          </p>

          <label className="cursor-pointer bg-primary text-primary-foreground px-6 py-2.5 rounded-full font-sans text-[13px] font-medium hover:scale-105 transition-transform active:scale-95">
            Procurar arquivos
            <input
              type="file"
              className="hidden"
              multiple
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={handleFileInput}
            />
          </label>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="w-full mt-6 flex flex-col gap-3">
            <h4 className="font-sans text-[14px] font-medium text-foreground px-1">
              Arquivos selecionados ({files.length})
            </h4>
            {files.map((file, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-card"
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="text-muted-foreground">
                    <FileText size={20} />
                  </div>
                  <span className="font-sans text-[13px] text-foreground truncate">
                    {file.name}
                  </span>
                </div>
                <button
                  onClick={() => removeFile(i)}
                  className="text-muted-foreground hover:text-alert font-sans text-[12px] px-2"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Manual Data Form */}
        <div className="w-full mt-6">
          <button
            onClick={() => setShowManualForm(!showManualForm)}
            className="w-full flex items-center justify-between p-4 rounded-xl border border-border/60 bg-card hover:bg-secondary/30 transition-colors"
          >
            <span className="font-sans text-[14px] font-medium text-foreground">
              Inserir dados corporais manualmente (Opcional)
            </span>
            {showManualForm ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>
          
          {showManualForm && (
            <div className="mt-3 p-5 rounded-xl border border-border/60 bg-card/50 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">Peso (kg)</label>
                <input type="number" name="peso" value={manualData.peso} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 75.5" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">IMC</label>
                <input type="number" name="imc" value={manualData.imc} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 24.5" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">Gordura Corporal (%)</label>
                <input type="number" name="gordura" value={manualData.gordura} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 18.2" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">Massa Muscular (kg)</label>
                <input type="number" name="massaMuscular" value={manualData.massaMuscular} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 35.1" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">Taxa Metabólica Basal (kcal)</label>
                <input type="number" name="tmb" value={manualData.tmb} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 1650" />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-sans text-[12px] text-muted-foreground">Gordura Visceral (nível)</label>
                <input type="number" name="gorduraVisceral" value={manualData.gorduraVisceral} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 6" />
              </div>
              <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                <label className="font-sans text-[12px] text-muted-foreground">Idade Corporal / Metabólica</label>
                <input type="number" name="idadeCorporal" value={manualData.idadeCorporal} onChange={handleInputChange} className="px-3 py-2 rounded-lg bg-background border border-border/50 text-sm outline-none focus:border-primary/50" placeholder="Ex: 32" />
              </div>
            </div>
          )}
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="w-full mt-6 p-4 rounded-xl bg-alert-soft text-alert border border-alert/20 font-sans text-[13px]">
            <strong>Erro: </strong> {errorMsg}
          </div>
        )}

        {/* Action Button */}
        <div className="w-full mt-10">
          <button
            onClick={handleAnalyze}
            disabled={(files.length === 0 && Object.values(manualData).every(v => v === "")) || isProcessing}
            className={cn(
              "w-full flex items-center justify-center gap-2 py-4 rounded-2xl font-sans text-[15px] font-semibold transition-all duration-300",
              (files.length > 0 || Object.values(manualData).some(v => v !== "")) && !isProcessing
                ? "bg-foreground text-background hover:-translate-y-1 hover:shadow-lg active:scale-[0.98]"
                : "bg-secondary text-muted-foreground cursor-not-allowed"
            )}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <span className="animate-spin rounded-full h-4 w-4 border-2 border-background border-t-transparent"></span>
                {statusMessage}
              </div>
            ) : (
              <>
                Analisar meus exames
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
