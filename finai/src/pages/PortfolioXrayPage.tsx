import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/LoadingSpinner";
import { 
  PieChart, Pie, Cell, Legend, ResponsiveContainer, Tooltip,
  AreaChart, Area, XAxis, YAxis, CartesianGrid
} from "recharts";
import { portfolioApi } from "@/lib/api";
import { toast } from "sonner";
import { AlertCircle, CheckCircle } from "lucide-react";

const COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))",
];

export default function PortfolioXrayPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please upload a PDF first");
      return;
    }
    setLoading(true);
    setResults(null);
    try {
      // Fake upload for UI effect, since parsing PDFs in local requires the backend
      const extracted = await portfolioApi.upload(file);
      const analysisDetails = await portfolioApi.analyze({ portfolioData: extracted.extractedText });
      setResults(analysisDetails.analysis);
      toast.success("Portfolio analysis generated!");
    } catch (err: any) {
      toast.error("Failed to parse portfolio");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fundsChartData = results?.fundsFound ? results.fundsFound.map((f: any) => ({ name: f.name, value: f.allocationPercent || 1, category: f.category })) : [];

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground">🔍 Portfolio X-Ray</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Deep dive into your mutual fund portfolio</p>
      </div>

      {!results && (
        <Card className="card-shadow">
          <CardContent className="p-6">
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border p-12 text-center">
              <p className="text-lg font-medium text-foreground">Upload CAMS or KFintech PDF</p>
              <p className="mt-1 text-sm text-muted-foreground">We'll reconstruct your complete portfolio</p>
              <label className="mt-4 cursor-pointer">
                <Button variant="outline" asChild><span>Choose PDF</span></Button>
                <input type="file" accept=".pdf" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
              </label>
              {file && <p className="mt-2 text-sm text-primary">{file.name}</p>}
            </div>
            <Button onClick={handleUpload} disabled={loading || !file} className="mt-4 w-full sm:w-auto">
              {loading ? "Analyzing Document…" : "Analyze Portfolio"}
            </Button>
          </CardContent>
        </Card>
      )}

      {loading && <LoadingSpinner className="py-12" />}

      {results && (
        <div className="space-y-6 animate-fade-in">
          {results.overlapWarning && (
            <div className="bg-destructive/10 text-destructive p-4 rounded-xl flex items-center justify-center gap-2">
              <AlertCircle className="w-5 h-5" />
              <p className="font-medium">Portfolio Overlap Detected! Consider optimizing your fund mix.</p>
            </div>
          )}

          {results.detailedRecommendations && results.detailedRecommendations.length > 0 && (
            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">Detailed Action Plan</CardTitle></CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {results.detailedRecommendations.map((rec: any, i: number) => (
                    <div key={i} className="flex gap-4 p-4 rounded-lg bg-background border border-border hover:border-primary/50 transition-colors">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary font-bold">
                        {i + 1}
                      </div>
                      <div>
                        <h5 className="font-medium text-foreground">{rec.title}</h5>
                        <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Portfolio Scan */}
            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">Detected Funds Mix</CardTitle></CardHeader>
              <CardContent>
                {fundsChartData.length > 0 ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={fundsChartData} cx="50%" cy="50%" outerRadius={80} innerRadius={60} paddingAngle={5} dataKey="value" label={({ name }) => `${name.split(" ")[0]}`}>
                          {fundsChartData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip formatter={(value) => `${value}%`} contentStyle={{ borderRadius: '8px' }} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Failed to visualize funds from text.</p>
                )}
              </CardContent>
            </Card>

            {/* Savings Growth Chart or Fallback */}
            {results.savingsStrategyGraph && results.savingsStrategyGraph.length > 0 ? (
              <Card className="card-shadow">
                <CardHeader><CardTitle className="font-serif text-lg">5-Year Growth Projection</CardTitle></CardHeader>
                <CardContent>
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={results.savingsStrategyGraph}>
                        <defs>
                          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                        <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                        <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 12 }} />
                        <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} contentStyle={{ borderRadius: '8px' }} />
                        <Area type="monotone" dataKey="projectedValue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="card-shadow">
                <CardHeader><CardTitle className="font-serif text-lg">AI Recommendations</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {results.suggestions?.map((item: string, idx: number) => (
                      <div key={idx} className="flex gap-3 rounded-lg border border-primary/20 bg-primary/5 p-4 items-start">
                        <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <p className="text-sm font-medium">{item}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <Button variant="outline" onClick={() => { setResults(null); setFile(null); }}>Upload Another Portfolio</Button>
        </div>
      )}
    </div>
  );
}
