import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import LoadingSpinner from "@/components/LoadingSpinner";
import { coupleApi } from "@/lib/api";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function CouplePlannerPage() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const [partnerBEmail, setPartnerBEmail] = useState("");
  const [combinedGoals, setCombinedGoals] = useState("");
  const [jointInsurance, setJointInsurance] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResults(null);
    try {
      const resp = await coupleApi.plan({
        partnerBEmail,
        combinedGoals: combinedGoals.split(",").map(g => g.trim()),
        jointInsurance
      });
      setResults(resp.plan);
      toast.success("Joint plan generated successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to generate couple plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl text-foreground">💑 Couple's Money Planner</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Plan your finances together, grow wealth faster</p>
      </div>

      <Card className="card-shadow">
        <CardHeader><CardTitle className="font-serif text-lg">Your Joint Setup</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Partner's Email Address (Must be registered)</Label>
              <Input type="email" placeholder="partner@gmail.com" value={partnerBEmail} onChange={e => setPartnerBEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Combined Goals (Comma Separated)</Label>
              <Input placeholder="House, Car, World Tour" value={combinedGoals} onChange={e => setCombinedGoals(e.target.value)} />
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" id="insurance" checked={jointInsurance} onChange={e => setJointInsurance(e.target.checked)} className="rounded border-gray-300" />
              <Label htmlFor="insurance">We have joint insurance</Label>
            </div>
            <div className="pt-2">
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? "Planning…" : "Generate AI Joint Plan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading && <LoadingSpinner className="py-12" />}

      {results && (
        <div className="space-y-6 animate-fade-in">
          {/* SIP Split */}
          <Card className="card-shadow">
            <CardHeader><CardTitle className="font-serif text-lg">Recommended Contribution Split</CardTitle></CardHeader>
            <CardContent>
              <div className="h-48 overflow-x-auto">
                <div className="min-w-[300px] h-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[{ name: "You vs Partner", You: results.partnerASharePercent, Partner: results.partnerBSharePercent }]} margin={{ top: 10, right: 20, left: 10, bottom: 40 }} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis type="number" domain={[0, 100]} tickFormatter={v => `${v}%`} />
                      <YAxis dataKey="name" type="category" width={100} />
                      <Tooltip formatter={(v: number) => `${v}%`} />
                      <Legend />
                      <Bar dataKey="You" stackId="a" fill="hsl(var(--chart-1))" radius={[0, 0, 0, 0]} barSize={40} />
                      <Bar dataKey="Partner" stackId="a" fill="hsl(var(--chart-3))" radius={[0, 4, 4, 0]} barSize={40} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Plan */}
          {results.jointActionPlan?.length > 0 && (
            <Card className="card-shadow">
              <CardHeader><CardTitle className="font-serif text-lg">Joint Optimization Plan</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {results.jointActionPlan.map((action: string, i: number) => (
                    <div key={i} className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <p className="font-medium text-foreground">{action}</p>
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
