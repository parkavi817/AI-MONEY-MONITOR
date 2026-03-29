import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wallet, TrendingUp, Target, Flame, Calculator, HeartPulse, CalendarHeart, PieChart, Users, Sparkles, Send, Bot } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StatCard from "@/components/StatCard";
import ScoreGauge from "@/components/ScoreGauge";
import { dashboardApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import LoadingSpinner from "@/components/LoadingSpinner";

const tools = [
  { to: "/fire-planner", icon: Flame, label: "FIRE Planner", desc: "Plan early retirement", color: "bg-chart-6/10 text-chart-6" },
  { to: "/tax-wizard", icon: Calculator, label: "Tax Wizard", desc: "Optimize your taxes", color: "bg-chart-3/10 text-chart-3" },
  { to: "/health-score", icon: HeartPulse, label: "Health Score", desc: "5-min assessment", color: "bg-primary/10 text-primary" },
  { to: "/life-event", icon: CalendarHeart, label: "Life Events", desc: "Big moment advice", color: "bg-chart-4/10 text-chart-4" },
  { to: "/portfolio-xray", icon: PieChart, label: "Portfolio X-Ray", desc: "Deep fund analysis", color: "bg-chart-5/10 text-chart-5" },
  { to: "/couple-planner", icon: Users, label: "Couple's Planner", desc: "Plan together", color: "bg-chart-2/10 text-chart-2" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [summaryData, setSummaryData] = useState<any>(null);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  // AI Insight State
  const [insightQuery, setInsightQuery] = useState("");
  const [insightReport, setInsightReport] = useState<string | null>(null);
  const [generatingInsight, setGeneratingInsight] = useState(false);

  useEffect(() => {
    async function loadStats() {
      setLoadingSummary(true);
      setSummaryError(null);
      try {
        const stats = await dashboardApi.getSummary();
        setSummaryData(stats.overview);
      } catch (err: any) {
        console.error("Failed to load dashboard stats", err);
        setSummaryError(err.message || 'Failed to load summary');
      } finally {
        setLoadingSummary(false);
      }
    }
    loadStats();
  }, []);

  const handleAskMentor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insightQuery.trim()) return;
    
    setGeneratingInsight(true);
    setInsightReport(null);
    try {
      const res = await dashboardApi.getInsight({ question: insightQuery });
      setInsightReport(res.report);
      toast.success("AI Mentor Report Generated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate report");
    } finally {
      setGeneratingInsight(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 sm:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
        <div className="absolute top-4 right-4 opacity-10">
          <Sparkles className="h-24 w-24 text-accent" />
        </div>
        <div className="relative">
          <h1 className="font-serif text-2xl sm:text-3xl text-white">Welcome back, {user?.name || "there"} 👋</h1>
          <p className="mt-1 text-sm sm:text-base text-white/70">Here is your live AI Money Mentor overview</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid gap-3 sm:gap-4 grid-cols-2 xl:grid-cols-4">
        <StatCard title="Tracked Investments" value={`₹${(summaryData?.totalInvestments || 0).toLocaleString()}`} icon={Wallet} trend={{ value: "Live Sync", positive: true }} />
        <StatCard title="Total Goals" value={summaryData?.totalGoals || 0} icon={Target} subtitle="Managed by AI" />
        <StatCard title="Plan Status" value="Active" icon={TrendingUp} trend={{ value: "On Track", positive: true }} />
        <StatCard title="Health Snapshot" value={summaryData?.healthScore ? "Score: " + summaryData.healthScore : "Needs Assessment"} icon={HeartPulse} subtitle="Taken Recently" />
      </div>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        {/* Health Score */}
        <Card className="card-shadow border-0 elevated-shadow flex flex-col items-center justify-center py-6 lg:col-span-3">
          <CardHeader className="pb-0">
            <CardTitle className="font-serif text-base sm:text-lg text-center">Your Last Money Health Score</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-2">
            <ScoreGauge score={summaryData?.healthScore || 0} label={summaryData?.healthScore ? "out of 100" : "Take Assessment"} />
            <Link to="/health-score" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              {summaryData?.healthScore ? "Retake Assessment" : "Start your First Assessment"} <Sparkles className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Ask Your AI Mentor Contextual Form */}
      <div className="grid gap-4 lg:grid-cols-1">
        <Card className="card-shadow border-0 elevated-shadow gradient-calm text-white flex flex-col overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-black/10 to-transparent pointer-events-none" />
          <CardHeader className="relative z-10 pb-2">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Bot className="h-6 w-6" /> Context-Aware AI Mentor
            </CardTitle>
            <p className="text-sm text-white/80">
              Ask a question about your taxes, goals, or investments. The AI automatically fetches your Health Score profile context to give you personalized advice!
            </p>
          </CardHeader>
          <CardContent className="relative z-10 space-y-4">
            <form onSubmit={handleAskMentor} className="flex gap-2">
              <Input
                value={insightQuery}
                onChange={(e) => setInsightQuery(e.target.value)}
                placeholder="e.g. Based on my current score and income, how should I tackle my taxes this year?"
                className="h-12 bg-white/10 text-white placeholder:text-white/50 border-white/20 focus-visible:ring-accent"
              />
              <Button type="submit" className="h-12 px-6 bg-accent text-accent-foreground hover:bg-accent/90" disabled={generatingInsight || !insightQuery.trim()}>
                {generatingInsight ? <LoadingSpinner className="h-5 w-5 border-white" /> : <><Send className="h-4 w-4 mr-2" /> Ask AI</>}
              </Button>
            </form>

            {insightReport && (
              <div className="mt-6 rounded-xl bg-black/20 p-6 backdrop-blur-sm animate-fade-in border border-white/10">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="h-5 w-5 text-accent" />
                  <h3 className="font-serif text-lg text-white">Your Personalized Report</h3>
                </div>
                <div className="prose prose-invert max-w-none text-white/90 text-sm leading-relaxed whitespace-pre-wrap">
                  {insightReport}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Tools */}
      <div>
        <h2 className="mb-3 sm:mb-4 font-serif text-lg sm:text-xl text-foreground">AI Financial Tools</h2>
        <div className="grid gap-2.5 sm:gap-3 grid-cols-2 lg:grid-cols-3">
          {tools.map((t) => (
            <Link key={t.to} to={t.to}>
              <Card className="card-shadow border-0 transition-all duration-200 hover:elevated-shadow hover:-translate-y-0.5">
                <CardContent className="flex items-center gap-3 p-3 sm:p-4">
                  <div className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl ${t.color}`}>
                    <t.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-xs sm:text-sm font-medium text-foreground truncate">{t.label}</span>
                    <span className="hidden sm:block text-xs text-muted-foreground">{t.desc}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
