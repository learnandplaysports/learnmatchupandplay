import { useEffect, useRef, useState } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { ArrowLeft, Send, Gauge } from "lucide-react";
import pb from "../lib/pocketbase";
import { useAuth } from "../lib/auth";
import type { Match, Message, Player } from "../lib/types";
import { QUICK_MESSAGES } from "../lib/types";
import { getPhoto } from "../lib/photo";

export default function Chat() {
  const { matchId } = useParams();
  const { user } = useAuth();
  const me = user!;
  const [other, setOther] = useState<Player | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchId) return;
    (async () => {
      try {
        const match = await pb.collection("matches").getOne<Match>(matchId, {
          expand: "userA,userB",
          requestKey: null,
        });
        const o = match.expand?.userA?.id === me.id ? match.expand?.userB : match.expand?.userA;
        setOther(o ?? null);
        const msgs = await pb.collection("messages").getFullList<Message>({
          filter: pb.filter("match = {:m}", { m: matchId }),
          sort: "created",
          requestKey: null,
        });
        setMessages(msgs);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();

    const subPromise = pb.collection("messages").subscribe<Message>(
      "*",
      (e) => {
        if (e.record.match !== matchId) return;
        setMessages((prev) => {
          if (e.action === "create") {
            if (prev.some((m) => m.id === e.record.id)) return prev;
            return [...prev, e.record];
          }
          if (e.action === "delete") return prev.filter((m) => m.id !== e.record.id);
          return prev;
        });
      },
      { requestKey: null }
    );

    return () => {
      subPromise.then((unsub) => unsub()).catch(() => {});
    };
  }, [matchId, me.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (body: string) => {
    const value = body.trim();
    if (!value || sending) return;
    setSending(true);
    setText("");
    try {
      await pb.collection("messages").create({ match: matchId, sender: me.id, text: value });
    } catch (err) {
      console.error("send failed", err);
      setText(value);
    } finally {
      setSending(false);
    }
  };

  if (notFound) return <Navigate to="/matches" replace />;

  return (
    <div className="min-h-screen bg-cream flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 bg-cream/90 backdrop-blur border-b border-sand">
        <Link to="/matches" className="grid place-items-center h-10 w-10 rounded-full hover:bg-blush transition text-ink">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        {other && (
          <>
            <img src={getPhoto(other)} alt={other.name} className="h-10 w-10 rounded-full object-cover" />
            <div className="leading-tight">
              <p className="font-800">{other.name}</p>
              <p className="text-xs text-ink-soft flex items-center gap-1">
                <Gauge className="h-3 w-3" /> {other.ntrp} &middot; {other.city}
              </p>
            </div>
          </>
        )}
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-2xl w-full mx-auto">
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <div key={i} className={`h-10 w-40 rounded-2xl bg-sand animate-pulse ${i % 2 ? "ml-auto" : ""}`} />)}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10">
            <p className="font-display text-2xl font-600">Say hello to {other?.name}</p>
            <p className="text-ink-soft text-sm mt-2">You both want to rally &mdash; break the ice below.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {messages.map((m) => {
              const mine = m.sender === me.id;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      mine
                        ? "bg-terracotta text-cream rounded-br-md"
                        : "bg-sand text-ink rounded-bl-md"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="sticky bottom-0 bg-cream/95 backdrop-blur border-t border-sand">
        <div className="max-w-2xl mx-auto px-4 py-3">
          {messages.length === 0 && !loading && (
            <div className="flex gap-2 overflow-x-auto pb-3 -mx-1 px-1">
              {QUICK_MESSAGES.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="shrink-0 px-3.5 py-2 rounded-full bg-blush text-terracotta text-sm font-700 hover:bg-sand transition"
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); send(text); }}
            className="flex items-center gap-2"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Message…"
              maxLength={1000}
              className="flex-1 rounded-full bg-sand/70 border border-sand px-5 py-3 text-ink placeholder:text-ink-soft/60 focus:border-terracotta outline-none transition"
            />
            <button
              type="submit"
              disabled={!text.trim() || sending}
              aria-label="Send"
              className="grid place-items-center h-12 w-12 shrink-0 rounded-full bg-terracotta text-cream hover:bg-clay transition shadow disabled:opacity-50"
            >
              <Send className="h-5 w-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
