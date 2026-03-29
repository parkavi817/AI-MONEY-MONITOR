import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoadingSpinner from "@/components/LoadingSpinner";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell 
} from "recharts";
import { taxApi } from "@/lib/api";
import { toast } from "sonner";

const COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))",
];

export default function TaxWizardPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);

  // Manual inputs
  const [salary, setSalary] = useState(1200000);
  const [hra, setHra] = useState(360000);
  const [specialAllowance, setSpecialAllowance] = useState(240000);
  const [eightyC, setEightyC] = useState(100000);

  const handleAnalyzeUpload = async () => {
    if (!file) {
      toast.error("Please select a file first");
      return;
    }
    setLoading(true);
    setResults(null);
    try {
      // 1. Upload and parse
      const extracted = await taxApi.uploadForm16(file);
      // 2. Submit extracted text to LLM
      const analysis = await taxApi.analyze({ extractedText: extracted.extractedText });
      setResults(analysis.analysis);
      toast.success("Tax form analyzed successfully");
    } catch (err: any) {
      toast.error(err.message || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeManual = async () => {
    setLoading(true);
    setResults(null);
    try {
      const data = { salary, hra, specialAllowance, section80C: eightyC };
      const analysis = await taxApi.analyze(data);
      setResults(analysis.analysis);
      toast.success("Tax calculation successful!");
    } catch (err: any) {
      toast.error(err.message || "Calculation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground">🧙 Tax Wizard</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Optimize your taxes with AI-powered analysis</p>
      </div>

      <Tabs defaultValue="upload" className="space-y-4">
        <TabsList>
          <TabsTrigger value="upload">Upload Form 16</TabsTrigger>
          <TabsTrigger value="manual">Manual Input</TabsTrigger>
        </TabsList>

        <TabsContent value="upload">
          <Card className="card-shadow">
            <CardContent className="p-6">
              <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-12 text-center">
                <p className="text-sm text-muted-foreground">Drop your Form 16 PDF here or</p>
                <label className="mt-3 cursor-pointer">
                  <Button variant="outline" asChild><span>Browse Files</span></Button>
                  <input type="file" accept=".pdf" className="hidden" onChange={e => { setFile(e.target.files?.[0] || null); }} />
                </label>
                {file && <p className="mt-2 text-sm text-primary">{file.name}</p>}
              </div>
              <Button onClick={handleAnalyzeUpload} disabled={loading || !file} className="mt-4 w-full sm:w-auto">
                {loading ? "Analyzing Form…" : "Analyze PDF"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manual">
          <Card className="card-shadow">
            <CardContent className="p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Basic Salary (₹/year)</Label>
                  <Input type="number" value={salary} onChange={(e) => setSalary(Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>HRA Received (₹/year)</Label>
                  <Input type="number" value={hra} onChange={(e) => setHra(Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Special Allowance (₹/year)</Label>
                  <Input type="number" value={specialAllowance} onChange={(e) => setSpecialAllowance(Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>80C Investments (₹)</Label>
                  <Input type="number" value={eightyC} onChange={(e) => setEightyC(Number(e.target.value))} />
                </div>
              </div>
              <Button onClick={handleAnalyzeManual} disabled={loading} className="mt-4 w-full sm:w-auto">
                {loading ? "Calculating…" : "Calculate Tax"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {loading && <LoadingSpinner className="py-12" />}

      {results && (
        <div className="space-y-6 animate-fade-in">
          <Card className="card-shadow">
            <CardHeader><CardTitle className="font-serif text-lg">Regime Summary</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-border p-5">
                  <p className="text-sm text-muted-foreground">Old Regime Tax</p>
                  <p className="text-3xl font-bold tracking-tight">₹{(results.oldRegimeTax || 0).toLocaleString()}</p>
                </div>
                <div className="rounded-xl border border-border p-5">
                  <p className="text-sm text-muted-foreground">New Regime Tax</p>
                  <p className="text-3xl font-bold tracking-tight">₹{(results.newRegimeTax || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-6 rounded-lg bg-primary/10 p-4 text-center">
                <p className="text-sm text-muted-foreground">AI Recommendation</p>
                <p className="font-serif text-xl text-primary">{results.recommended} Regime</p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {results.taxComparisonGraph && results.taxComparisonGraph.length > 0 && (
              <Card className="card-shadow">
                <CardHeader><CardTitle className="font-serif text-lg">Regime Comparison</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={results.taxComparisonGraph}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                        <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                        <YAxis tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ borderRadius: '8px' }} />
                        <Legend />
                        <Bar dataKey="Old" name="Old Regime" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="New" name="New Regime" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {results.incomeDistributionPie && results.incomeDistributionPie.length > 0 && (
              <Card className="card-shadow">
                <CardHeader><CardTitle className="font-serif text-lg">Income Distribution</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie 
                          data={results.incomeDistributionPie} 
                          cx="50%" cy="50%" 
                          innerRadius={60} 
                          outerRadius={80} 
                          paddingAngle={5} 
                          dataKey="value"
                        >
                          {results.incomeDistributionPie.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ borderRadius: '8px' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {results.detailedTaxSteps && results.detailedTaxSteps.length > 0 && (
            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">Detailed Action Plan</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {results.detailedTaxSteps.map((step: any, i: number) => (
                    <div key={i} className="flex gap-4 p-4 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                        {i + 1}
                      </div>
                      <div>
                        <h5 className="font-medium text-foreground">{step.title}</h5>
                        <p className="text-sm text-muted-foreground mt-1">{step.action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Missed Deductions */}
          {results.missedDeductions?.length > 0 && (
            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">AI Deductions Assessment</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.missedDeductions.map((item: string, i: number) => (
                    <div key={i} className="flex items-center justify-between rounded-lg border border-border p-4">
                      <div>
                        <p className="text-sm text-foreground">{item}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
