import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import ScoreGauge from "@/components/ScoreGauge";
import LoadingSpinner from "@/components/LoadingSpinner";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer,
} from "recharts";
import { ArrowRight, ArrowLeft, MessageCircle, Plus, X, Target, Wallet } from "lucide-react";

const questions = [
  {
    key: "savings",
    category: "Savings Rate",
    question: "How much of your monthly income do you save or invest?",
    options: [
      { label: "Less than 10%", score: 25 },
      { label: "10–20%", score: 50 },
      { label: "20–35%", score: 75 },
      { label: "More than 35%", score: 95 },
    ],
  },
  {
    key: "debt",
    category: "Debt Management",
    question: "How would you describe your current debt situation?",
    options: [
      { label: "Struggling to make minimum payments", score: 20 },
      { label: "Managing debt but it's significant", score: 45 },
      { label: "Low debt, paying it off steadily", score: 75 },
      { label: "Debt-free or only low-interest mortgage", score: 95 },
    ],
  },
  {
    key: "emergency",
    category: "Emergency Fund",
    question: "How many months of expenses could you cover if you lost your income today?",
    options: [
      { label: "Less than 1 month", score: 15 },
      { label: "1–3 months", score: 40 },
      { label: "3–6 months", score: 70 },
      { label: "More than 6 months", score: 95 },
    ],
  },
  {
    key: "insurance",
    category: "Insurance Coverage",
    question: "How well are you and your family covered by insurance?",
    options: [
      { label: "No insurance at all", score: 10 },
      { label: "Only basic health insurance", score: 40 },
      { label: "Health + term life insurance", score: 70 },
      { label: "Comprehensive coverage (health, life, critical illness)", score: 95 },
    ],
  },
  {
    key: "investments",
    category: "Investment Diversity",
    question: "How diversified are your investments?",
    options: [
      { label: "I don't invest at all", score: 10 },
      { label: "Only fixed deposits or savings account", score: 35 },
      { label: "Mix of equity and debt (mutual funds, stocks)", score: 70 },
      { label: "Well-diversified across equity, debt, gold, real estate", score: 95 },
    ],
  },
  {
    key: "goals",
    category: "Goal Planning",
    question: "Do you have clearly defined financial goals with a plan to achieve them?",
    options: [
      { label: "No goals defined", score: 10 },
      { label: "Vague goals but no concrete plan", score: 35 },
      { label: "Some goals with SIPs or savings allocated", score: 70 },
      { label: "All major goals mapped with timelines and investments", score: 95 },
    ],
  },
];

export default function HealthScorePage() {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);
  
  // New States for Data Sync
  const [showDataStep, setShowDataStep] = useState(false);
  const [investments, setInvestments] = useState<{name: string, type: string, currentValue: number}[]>([]);
  const [goals, setGoals] = useState<{name: string, targetAmount: number, targetDate: string}[]>([]);

  const q = questions[currentQ];
  const isLast = currentQ === questions.length - 1;
  const progress = ((currentQ + (selected ? 1 : 0)) / questions.length) * 100;

  const [apiResult, setApiResult] = useState<any>(null);

  const handleNext = () => {
    if (!selected) return;
    const scoreVal = q.options.find(o => o.label === selected)?.score ?? 50;
    const newAnswers = { ...answers, [q.key]: scoreVal };
    setAnswers(newAnswers);

    if (isLast) {
      setShowDataStep(true); // Intercept and show the Deep Dive form
    } else {
      setCurrentQ(currentQ + 1);
      setSelected(answers[questions[currentQ + 1]?.key]?.toString() ?? "");
      const nextKey = questions[currentQ + 1]?.key;
      if (newAnswers[nextKey]) {
        const opt = questions[currentQ + 1].options.find(o => o.score === newAnswers[nextKey]);
        setSelected(opt?.label ?? "");
      } else {
        setSelected("");
      }
    }
  };

  const handleSubmitFinal = async () => {
    setLoading(true);
    setShowDataStep(false);
    try {
      const { healthApi } = await import("@/lib/api");
      const resp = await healthApi.calculate({ answers, investments, goals });
      setApiResult(resp.score);
      setShowResult(true);
    } catch (err: any) {
      console.error("Health API Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentQ === 0) return;
    const prevQ = questions[currentQ - 1];
    const prevScore = answers[prevQ.key];
    const prevOpt = prevQ.options.find(o => o.score === prevScore);
    setSelected(prevOpt?.label ?? "");
    setCurrentQ(currentQ - 1);
  };

  const totalScore = apiResult ? apiResult.totalScore : Math.round(
    Object.values(answers).reduce((a, b) => a + b, 0) / questions.length
  );

  const radarData = questions.map(q => ({
    category: q.category,
    score: apiResult ? apiResult[q.key] : (answers[q.key] ?? 0),
    fullMark: 100,
  }));

  const restart = () => {
    setCurrentQ(0);
    setAnswers({});
    setSelected("");
    setShowResult(false);
    setShowDataStep(false);
    setInvestments([]);
    setGoals([]);
    setApiResult(null);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground">💚 Money Health Score</h1>
        <p className="text-sm sm:text-base text-muted-foreground">
          Answer 6 quick questions and let AI assess your financial health
        </p>
      </div>

      {!showResult && !loading ? (
        !showDataStep ? (
          <div className="space-y-4">
            {/* Progress bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Question {currentQ + 1} of {questions.length}</span>
                <span>{Math.round(progress)}% complete</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <Card className="card-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <MessageCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{q.category}</p>
                    <CardTitle className="font-serif text-base sm:text-lg leading-snug">
                      {q.question}
                    </CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <RadioGroup value={selected} onValueChange={setSelected} className="space-y-2">
                  {q.options.map((opt) => (
                    <label
                      key={opt.label}
                      className={`flex items-center gap-3 rounded-xl border-2 p-3 sm:p-4 cursor-pointer transition-all ${
                        selected === opt.label
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <RadioGroupItem value={opt.label} />
                      <span className="text-sm text-foreground">{opt.label}</span>
                    </label>
                  ))}
                </RadioGroup>

                <div className="flex gap-3 pt-2">
                  {currentQ > 0 && (
                    <Button variant="outline" onClick={handleBack} size="sm">
                      <ArrowLeft className="h-4 w-4 mr-1" /> Back
                    </Button>
                  )}
                  <Button onClick={handleNext} disabled={!selected} size="sm" className="ml-auto">
                    {isLast ? "Deep Dive" : "Next"} <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="font-serif text-xl flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" /> Your Investments
                </CardTitle>
                <p className="text-sm text-muted-foreground">Add your current investments so we can sync your Dashboard.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {investments.map((inv, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-3 items-end border bg-muted/20 p-3 rounded-lg">
                    <div className="flex-1 w-full space-y-1">
                      <Label className="text-xs">Category</Label>
                      <select 
                        value={inv.type} 
                        onChange={(e) => {
                          const newInv = [...investments];
                          newInv[idx].type = e.target.value;
                          setInvestments(newInv);
                        }}
                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="MF">Mutual Funds</option>
                        <option value="Stock">Stocks</option>
                        <option value="FD">Fixed Deposits</option>
                        <option value="RealEstate">Real Estate</option>
                      </select>
                    </div>
                    <div className="flex-1 w-full space-y-1">
                      <Label className="text-xs">Name/Desc</Label>
                      <Input value={inv.name} onChange={(e) => {
                        const newInv = [...investments];
                        newInv[idx].name = e.target.value;
                        setInvestments(newInv);
                      }} placeholder="e.g. Parag Parikh Flexi" className="h-9" />
                    </div>
                    <div className="flex-1 w-full space-y-1">
                      <Label className="text-xs">Value (₹)</Label>
                      <Input type="number" value={inv.currentValue || ''} onChange={(e) => {
                        const newInv = [...investments];
                        newInv[idx].currentValue = Number(e.target.value);
                        setInvestments(newInv);
                      }} placeholder="50000" className="h-9" />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setInvestments(investments.filter((_, i) => i !== idx))}>
                      <X className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => setInvestments([...investments, { name: "", type: "MF", currentValue: 0 }])}>
                  <Plus className="h-4 w-4 mr-2" /> Add Investment
                </Button>
              </CardContent>
            </Card>

            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="font-serif text-xl flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" /> Long-term Goals
                </CardTitle>
                <p className="text-sm text-muted-foreground">Add what you are saving for to sync with the Life Planner.</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {goals.map((g, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row gap-3 items-end border bg-muted/20 p-3 rounded-lg">
                    <div className="flex-[2] w-full space-y-1">
                      <Label className="text-xs">Goal Name</Label>
                      <Input value={g.name} onChange={(e) => {
                        const newG = [...goals];
                        newG[idx].name = e.target.value;
                        setGoals(newG);
                      }} placeholder="e.g. Dream House" className="h-9" />
                    </div>
                    <div className="flex-1 w-full space-y-1">
                      <Label className="text-xs">Target (₹)</Label>
                      <Input type="number" value={g.targetAmount || ''} onChange={(e) => {
                        const newG = [...goals];
                        newG[idx].targetAmount = Number(e.target.value);
                        setGoals(newG);
                      }} placeholder="10000000" className="h-9" />
                    </div>
                    <div className="flex-1 w-full space-y-1">
                      <Label className="text-xs">Target Year</Label>
                      <Input type="number" min="2025" max="2100" value={g.targetDate ? new Date(g.targetDate).getFullYear() : ''} onChange={(e) => {
                        const newG = [...goals];
                        newG[idx].targetDate = new Date(`${e.target.value}-01-01`).toISOString();
                        setGoals(newG);
                      }} placeholder="2035" className="h-9" />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => setGoals(goals.filter((_, i) => i !== idx))}>
                      <X className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => setGoals([...goals, { name: "", targetAmount: 0, targetDate: new Date().toISOString() }])}>
                  <Plus className="h-4 w-4 mr-2" /> Add Goal
                </Button>
              </CardContent>
            </Card>

            <div className="flex justify-between items-center px-2">
              <Button variant="ghost" onClick={() => setShowDataStep(false)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back to Quiz
              </Button>
              <Button onClick={handleSubmitFinal} className="bg-primary px-8">
                Generate Full Health Score <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        )
      ) : null}

      {loading && <LoadingSpinner className="py-12" />}

      {showResult && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="card-shadow flex flex-col items-center justify-center py-8">
              <ScoreGauge score={totalScore} label="Money Health Score" size="lg" />
              <Button variant="outline" className="mt-6" onClick={restart}>
                Retake Assessment
              </Button>
            </Card>

            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">Category Breakdown</CardTitle></CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="hsl(var(--border))" />
                      <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                      <Radar name="Score" dataKey="score" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="card-shadow">
            <CardHeader><CardTitle className="font-serif text-lg">Improvement Areas</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {questions
                  .filter(q => answers[q.key] !== undefined)
                  .sort((a, b) => (answers[a.key] ?? 0) - (answers[b.key] ?? 0))
                  .slice(0, 3)
                  .map(q => (
                    <div key={q.key} className="rounded-lg border border-border bg-warning/5 p-4">
                      <p className="font-medium text-foreground">{q.category} — {answers[q.key]}%</p>
                      <p className="text-sm text-muted-foreground">
                        Focus on improving your {q.category.toLowerCase()} to boost your overall score.
                      </p>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
