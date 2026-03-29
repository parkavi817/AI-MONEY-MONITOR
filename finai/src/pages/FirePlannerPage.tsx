import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import LoadingSpinner from "@/components/LoadingSpinner";
import { fireApi } from "@/lib/api";
import { toast } from "sonner";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))",
];

export default function FirePlannerPage() {
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  const [currentAge, setCurrentAge] = useState(30);
  const [monthlyIncome, setMonthlyIncome] = useState(150000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(65000);
  const [existingCorpus, setExistingCorpus] = useState(2500000);
  const [retirementAge, setRetirementAge] = useState(45);
  const [riskProfile, setRiskProfile] = useState("moderate");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (retirementAge <= currentAge) {
      toast.error("Retirement age must be greater than current age");
      return;
    }

    setLoading(true);
    setResultData(null);
    try {
      const resp = await fireApi.calculate({
        currentAge,
        retirementAge,
        monthlyExpenses,
        existingCorpus
      });
      setResultData(resp.plan);
      toast.success("FIRE plan generated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground">🔥 FIRE Path Planner</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Plan your path to Financial Independence, Retire Early</p>
      </div>

      <Card className="card-shadow">
        <CardHeader><CardTitle className="font-serif text-lg">Your Financial Profile</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label>Age</Label>
              <Input type="number" value={currentAge} onChange={(e) => setCurrentAge(Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <Label>Monthly Income (₹)</Label>
              <Input type="number" value={monthlyIncome} onChange={(e) => setMonthlyIncome(Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <Label>Monthly Expenses (₹)</Label>
              <Input type="number" value={monthlyExpenses} onChange={(e) => setMonthlyExpenses(Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <Label>Current Investments (₹)</Label>
              <Input type="number" value={existingCorpus} onChange={(e) => setExistingCorpus(Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <Label>Target FIRE Age</Label>
              <Input type="number" value={retirementAge} onChange={(e) => setRetirementAge(Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <Label>Risk Profile</Label>
              <Select value={riskProfile} onValueChange={setRiskProfile}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="conservative">Conservative</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="aggressive">Aggressive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? "Calculating AI Plan…" : "Generate FIRE Roadmap"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading && <LoadingSpinner className="py-12" />}

      {resultData && (
        <div className="space-y-6 animate-fade-in">
          <Card className="card-shadow border-primary/20 bg-primary/5">
            <CardHeader><CardTitle className="font-serif text-xl text-primary">Your AI FIRE Strategy</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Target FIRE Age</p>
                  <p className="text-3xl font-bold tracking-tight">{resultData.fireAge || retirementAge}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Required Corpus</p>
                  <p className="text-3xl font-bold tracking-tight text-primary">₹{(resultData.requiredCorpus || 0).toLocaleString()}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Required Monthly SIP</p>
                  <p className="text-3xl font-bold tracking-tight">₹{(resultData.monthlySIP || 0).toLocaleString()}</p>
                </div>
              </div>
              
              <div className="space-y-8">
                <div>
                  <h3 className="font-medium text-foreground text-lg border-b border-border/50 pb-2">AI Status Assessment: <span className="text-primary">{resultData.status}</span></h3>
                </div>

                {resultData.projectedCorpusGraph && resultData.projectedCorpusGraph.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Wealth Projection</h4>
                    <div className="h-64 w-full rounded-xl p-4 bg-background border border-border">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={resultData.projectedCorpusGraph}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                          <XAxis dataKey="age" tickFormatter={(v) => `Age ${v}`} tick={{ fontSize: 12 }} />
                          <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 12 }} />
                          <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ borderRadius: '8px' }} />
                          <Legend />
                          <Bar dataKey="invested" name="Invested Amount" fill="hsl(var(--chart-2))" stackId="a" radius={[0, 0, 4, 4]} />
                          <Bar dataKey="balance" name="Total Corpus" fill="hsl(var(--primary))" stackId="a" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {resultData.assetAllocationPie && resultData.assetAllocationPie.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Recommended Asset Allocation</h4>
                    <div className="h-64 w-full rounded-xl p-4 bg-background border border-border">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie 
                            data={resultData.assetAllocationPie} 
                            cx="50%" cy="50%" 
                            innerRadius={60} 
                            outerRadius={80} 
                            paddingAngle={5} 
                            dataKey="value"
                          >
                            {resultData.assetAllocationPie.map((_: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => `${value}%`} contentStyle={{ borderRadius: '8px' }} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {resultData.detailedActionPlan && resultData.detailedActionPlan.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">Detailed Action Plan</h4>
                    <div className="space-y-3">
                      {resultData.detailedActionPlan.map((plan: any, i: number) => (
                        <div key={i} className="flex gap-4 p-4 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                            {i + 1}
                          </div>
                          <div>
                            <h5 className="font-medium text-foreground">{plan.step}</h5>
                            <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {resultData.recommendations?.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-medium text-sm text-foreground">General Advice:</p>
                    <ul className="list-disc pl-5 space-y-2">
                      {resultData.recommendations.map((rec: string, i: number) => (
                        <li key={i} className="text-muted-foreground">{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
