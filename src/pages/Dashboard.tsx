import { useEffect, useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Activity, LayoutDashboard, Pill, HeartPulse, UserCircle2, ScanLine, Download } from "lucide-react";
import { ScoreRing } from "../components/ScoreRing";
import { MetricRow } from "../components/MetricRow";
import { LabGroupCard } from "../components/LabGroupCard";
import { ActionCard } from "../components/ActionCard";
import { QuestionItem } from "../components/QuestionItem";
import { BodyEvolutionChart } from "../components/BodyEvolutionChart";
import { Reveal } from "../components/Reveal";
import { useReactToPrint } from "react-to-print";
import { generateMockAnalysis } from "../lib/analysisEngine";
import type { AnalysisOutput } from "../lib/types";
import { cn } from "../lib/utils";

export function Dashboard() {
  const location = useLocation();
  const [data, setData] = useState<AnalysisOutput | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [activeSection, setActiveSection] = useState("resumo");
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: "vitalize-relatorio",
    onBeforePrint: () => {
      setIsExporting(true);
      return Promise.resolve();
    },
    onAfterPrint: () => setIsExporting(false),
  });

  const handleExportPDF = () => {
    handlePrint();
  };

  useEffect(() => {
    // If we received data from the Upload page's AI parser, use it
    if (location.state?.analysisData) {
      setData(location.state.analysisData);
    } else {
      // Fallback to mock data if accessed directly for testing
      setData(generateMockAnalysis());
    }
  }, [location.state]);

  useEffect(() => {
    // Track active section on scroll
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-30% 0px -70% 0px" } // trigger when section is near top
    );

    const sections = document.querySelectorAll("section[id]");
    sections.forEach((s) => observer.observe(s));

    return () => observer.disconnect();
  }, [data]); // re-run when data loads and sections are rendered

  if (!data) return null;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-[264px] flex-col border-r border-border/50 h-screen sticky top-0 bg-background/50 backdrop-blur-sm p-6">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
            <Activity size={24} />
          </div>
          <div>
            <h1 className="font-display font-semibold text-[18px] text-foreground leading-none mb-1">
              Vitalize
            </h1>
            <p className="font-sans text-[11px] text-muted-foreground leading-none">
              Seu corpo, em português claro
            </p>
          </div>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <NavItem 
            active={activeSection === "resumo"} 
            icon={<LayoutDashboard size={18} />} 
            label="Resumo Geral" 
            targetId="resumo"
          />
          {data.blocks.body.current.length > 0 && (
            <NavItem 
              active={activeSection === "corpo"} 
              icon={<UserCircle2 size={18} />} 
              label="Raio-X do Corpo" 
              targetId="corpo"
            />
          )}
          {data.blocks.lab.groups.length > 0 && (
            <NavItem 
              active={activeSection === "sangue"} 
              icon={<HeartPulse size={18} />} 
              label="O que o Sangue Diz" 
              targetId="sangue"
            />
          )}
          <NavItem 
            active={activeSection === "plano"} 
            icon={<Pill size={18} />} 
            label="Plano de Ação" 
            targetId="plano"
          />
        </nav>

        <div className="mt-auto flex flex-col gap-4">
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className={cn(
              "flex items-center justify-center gap-2 w-full py-3 rounded-xl font-sans text-[14px] font-medium transition-all duration-200",
              isExporting
                ? "bg-secondary text-muted-foreground cursor-not-allowed"
                : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm active:scale-95"
            )}
          >
            {isExporting ? (
              <span className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></span>
            ) : (
              <Download size={18} />
            )}
            {isExporting ? "Gerando PDF..." : "Baixar PDF"}
          </button>

          <div className="p-4 bg-secondary/50 rounded-2xl">
            <h4 className="font-sans font-medium text-[13px] text-foreground mb-1 truncate">
              {data.patient.name}
            </h4>
            <p className="font-sans text-[12px] text-muted-foreground">
              {data.patient.age} anos · {data.patient.height_cm} cm
            </p>
            <p className="font-sans text-[11px] text-muted-foreground mt-2 pt-2 border-t border-border/50">
              Exames de {new Date(data.dates.lab).toLocaleDateString()}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main ref={contentRef} id="dashboard-content" className="flex-1 max-w-4xl mx-auto px-6 lg:px-12 py-10 lg:py-16 bg-background">
        
        {/* Mobile Header */}
        <div className="lg:hidden flex items-center justify-between mb-8 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
              <Activity size={20} />
            </div>
            <h1 className="font-display font-semibold text-[18px] text-foreground">
              Vitalize
            </h1>
          </div>
          <div className="text-right flex items-center gap-4">
            <p className="font-sans font-medium text-[12px] text-foreground">
              {data.patient.name.split(" ")[0]}
            </p>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="p-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              title="Baixar PDF"
            >
              {isExporting ? (
                <span className="block animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent"></span>
              ) : (
                <Download size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Hero Section */}
        <Reveal>
          <section id="resumo" className="mb-16 scroll-mt-10">
            <h2 className="font-display text-[40px] font-semibold text-foreground leading-tight mb-8">
              {data.summary.headline}
            </h2>
            <div className="grid md:grid-cols-[auto_1fr] gap-8 md:gap-12 items-center bg-card p-6 md:p-8 rounded-3xl border border-border/60 shadow-sm">
              <div className="flex flex-col items-center gap-4">
                <ScoreRing score={data.score.value} maxScore={data.score.max} />
                <div className="text-center">
                  <span className="font-sans text-[13px] font-medium text-foreground bg-secondary px-3 py-1 rounded-full">
                    Score InBody
                  </span>
                </div>
              </div>
              <div>
                <p className="font-sans text-[15px] text-muted-foreground leading-relaxed mb-6">
                  {data.summary.text}
                </p>
                <div className="flex gap-4">
                  <SummaryStat count={data.summary.counts.otimo} label="Ótimos" color="text-good" />
                  <SummaryStat count={data.summary.counts.atencao} label="Atenção" color="text-warn" />
                  <SummaryStat count={data.summary.counts.alerta} label="Conversar" color="text-alert" />
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Bloco 1: Raio-X do Corpo */}
        {data.blocks.body.current.length > 0 && (
          <section id="corpo" className="mb-16 scroll-mt-10">
            <Reveal delay={100}>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  <ScanLine size={20} />
                </div>
                <h3 className="font-display text-[30px] font-semibold text-foreground">
                  Raio-X do Corpo
                </h3>
              </div>
              <p className="font-sans text-[15px] text-muted-foreground mb-6">
                A bioimpedância separa seu peso em músculo, gordura e água. Veja o retrato atual e como você evoluiu.
              </p>
              
              <BodyEvolutionChart history={data.blocks.body.history} />
              
            </Reveal>
            
            <Reveal delay={200}>
              <div className="mt-8 bg-card rounded-3xl border border-border/60 p-6 shadow-sm flex flex-col pt-2">
                <h4 className="font-display text-[20px] font-semibold text-foreground mt-4 mb-4">Panorama atual</h4>
                {data.blocks.body.current.map((metric) => (
                  <MetricRow
                    key={metric.id}
                    label={metric.label}
                    value={metric.value}
                    unit={metric.unit}
                    status={metric.status}
                    note={metric.note}
                  />
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* Bloco 2: O que o Sangue Diz */}
        {data.blocks.lab.groups.length > 0 && (
          <section id="sangue" className="mb-16 scroll-mt-10">
            <Reveal delay={150}>
              <div className="flex items-center gap-2 mb-6">
                <div className="p-2 bg-primary/10 text-primary rounded-lg">
                  <HeartPulse size={20} />
                </div>
                <h3 className="font-display text-[30px] font-semibold text-foreground">
                  O que o Sangue Diz
                </h3>
              </div>
              <div className="grid gap-3">
                {data.blocks.lab.groups.map((group) => (
                  <LabGroupCard key={group.id} group={group} />
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* Bloco 3: Plano de Ação */}
        <section id="plano" className="mb-16 scroll-mt-10">
          <Reveal delay={200}>
            <div className="flex items-center gap-2 mb-6">
              <div className="p-2 bg-primary/10 text-primary rounded-lg">
                <Pill size={20} />
              </div>
              <h3 className="font-display text-[30px] font-semibold text-foreground">
                Plano de Ação
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {data.blocks.action.items.map((item) => (
                <ActionCard key={item.id} item={item} />
              ))}
            </div>
          </Reveal>
        </section>

        {/* Bloco 4: Guia com o Médico */}
        <section className="mb-8">
          <Reveal delay={250}>
            <div className="flex items-center gap-2 mb-2">
              <div className="p-2 bg-primary/10 text-primary rounded-lg">
                <UserCircle2 size={20} />
              </div>
              <h3 className="font-display text-[30px] font-semibold text-foreground">
                Guia com o Médico
              </h3>
            </div>
            <p className="font-sans text-[15px] text-muted-foreground mb-6">
              Copie as perguntas abaixo para levar na sua próxima consulta médica.
            </p>
            <div className="grid gap-3 mb-10">
              {data.blocks.doctor.questions.map((q, i) => (
                <QuestionItem key={i} index={i + 1} question={q} />
              ))}
            </div>
            
            <div className="p-6 bg-muted/50 rounded-2xl text-center">
              <p className="font-sans text-[13px] text-muted-foreground leading-relaxed">
                {data.disclaimer}
              </p>
            </div>
          </Reveal>
        </section>

      </main>
    </div>
  );
}

// Helpers
function NavItem({ active, icon, label, targetId }: { active?: boolean; icon: React.ReactNode; label: string; targetId: string }) {
  
  const handleClick = () => {
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "flex items-center gap-3 px-4 py-2.5 rounded-xl font-sans text-[14px] transition-colors w-full text-left",
        active
          ? "bg-foreground text-background font-medium shadow-sm"
          : "text-foreground/75 hover:bg-secondary/70"
      )}
    >
      <span className={cn(active ? "opacity-100" : "opacity-70")}>{icon}</span>
      {label}
    </button>
  );
}

function SummaryStat({ count, label, color }: { count: number; label: string; color: string }) {
  return (
    <div className="flex flex-col">
      <span className={cn("font-display text-[24px] font-semibold leading-none mb-1", color)}>
        {count}
      </span>
      <span className="font-sans text-[12px] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
