import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Gift, Heart, Baby, Landmark, Sparkles, MessageSquare } from "lucide-react";
import { lifeEventApi } from "@/lib/api";
import { toast } from "sonner";

const events = [
  { value: "bonus", label: "Received a Bonus", icon: Gift, gradient: "from-amber-500/10 to-orange-500/10" },
  { value: "inheritance", label: "Inheritance", icon: Landmark, gradient: "from-blue-500/10 to-indigo-500/10" },
  { value: "marriage", label: "Getting Married", icon: Heart, gradient: "from-pink-500/10 to-rose-500/10" },
  { value: "child", label: "Having a Child", icon: Baby, gradient: "from-green-500/10 to-teal-500/10" },
];

export default function LifeEventPage() {
  const [event, setEvent] = useState("");
  const [amount, setAmount] = useState("");
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<{ impact: string; actionPlan: string[]; estimatedCost: number } | null>(null);

  const handleSubmit = async () => {
    if (!event) return;
    setLoading(true);
    setAdvice(null);
    try {
      const selectedLabel = events.find(e => e.value === event)?.label || event;
      const resp = await lifeEventApi.getAdvice({
        eventType: selectedLabel,
        details: { amount: amount || 0, context }
      });
      setAdvice(resp.advice);
      toast.success("Life event advice generated!");
    } catch (err: any) {
      toast.error(err.message || "Failed to get advice");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl gradient-hero p-6 sm:p-8">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="h-5 w-5 text-accent" />
            <span className="text-xs font-medium uppercase tracking-wider text-accent">AI-Powered</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl text-white">Life Event Advisor</h1>
          <p className="mt-1 text-sm sm:text-base text-white/70">
            Get personalized financial advice for life's big moments
          </p>
        </div>
      </div>

      {/* Event Selection */}
      <Card className="card-shadow border-0 elevated-shadow">
        <CardHeader>
          <CardTitle className="font-serif text-lg">What's happening in your life?</CardTitle>
          <CardDescription>Select an event to get tailored advice</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {events.map(e => (
              <button
                key={e.value}
                onClick={() => setEvent(e.value)}
                className={`group relative flex flex-col items-center gap-3 rounded-2xl border-2 p-5 sm:p-6 transition-all duration-300 ${
                  event === e.value
                    ? "border-primary bg-primary/5 shadow-md scale-[1.02]"
                    : "border-border hover:border-primary/40 hover:shadow-sm hover:scale-[1.01]"
                }`}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${e.gradient} transition-transform duration-300 group-hover:scale-110`}>
                  <e.icon className={`h-6 w-6 transition-colors ${event === e.value ? "text-primary" : "text-muted-foreground"}`} />
                </div>
                <span className="text-xs sm:text-sm font-medium text-foreground text-center leading-tight">{e.label}</span>
                {event === e.value && (
                  <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary ring-2 ring-background" />
                )}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label className="text-sm font-medium">Amount involved (optional)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
              <Input
                type="number"
                placeholder="5,00,000"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="pl-7"
              />
            </div>
          </div>

          {/* Financial Context Box */}
          <div className="space-y-2 rounded-xl border border-dashed border-primary/30 bg-primary/[0.02] p-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-primary" />
              <Label className="text-sm font-medium text-foreground">
                Tell us about your financial situation
              </Label>
              <span className="ml-auto text-[10px] uppercase tracking-wider font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                Optional
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Share details like your income, existing investments, debts, or goals — this helps us tailor advice specifically to you.
            </p>
            <Textarea
              placeholder="e.g., I earn ₹1.2L/month, have ₹5L in mutual funds, ₹10L home loan remaining..."
              value={context}
              onChange={e => setContext(e.target.value)}
              className="min-h-[80px] resize-none border-primary/20 bg-background/80 text-sm placeholder:text-muted-foreground/60"
              rows={3}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={loading || !event}
            className="w-full sm:w-auto gap-2"
            size="lg"
          >
            {loading ? (
              "Thinking…"
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Get AI Advice
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {loading && <LoadingSpinner className="py-12" />}

      {advice && !loading && (
        <Card className="card-shadow border-0 elevated-shadow animate-fade-in overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-accent" />
              <CardTitle className="font-serif text-lg">AI Financial Strategy</CardTitle>
            </div>
            {advice.impact && <p className="text-sm text-muted-foreground mt-2">{advice.impact}</p>}
            {advice.estimatedCost ? <p className="text-sm font-medium text-primary mt-1">Estimated Impact/Cost: ₹{(advice.estimatedCost).toLocaleString()}</p> : null}
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {advice.actionPlan && advice.actionPlan.map((tip, i) => (
                <div
                  key={i}
                  className="flex gap-3 rounded-xl border border-border bg-secondary/30 p-4 transition-colors hover:bg-secondary/50"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
