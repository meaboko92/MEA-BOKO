import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./lib/supabase.js";
import "./central-ai-workspace.css";

const starterPrompts = {
  general: ["Help me coordinate MEA BOKO departments", "Prepare a business lead follow-up draft", "Explain the Super App integrations"],
  coffee: ["Find approved Ethiopian coffee offers", "How can I register as a coffee supplier?", "Explain Guji coffee origins"],
};

export default function CentralAIWorkspace() {
  const [department, setDepartment] = useState("general");
  const [language, setLanguage] = useState("en");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [connection, setConnection] = useState("Checking secure session…");
  const [lastDepartment, setLastDepartment] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [speakReplies, setSpeakReplies] = useState(false);
  const fileRef = useRef(null);
  const recognitionRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      const ready = Boolean(data?.session?.access_token);
      setSignedIn(ready);
      setConnection(error ? "Session check needs attention" : ready ? "Signed in · secure AI access" : "Sign in required");
      setCheckingSession(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.access_token));
      setConnection(session?.access_token ? "Signed in · secure AI access" : "Sign in required");
    });
    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, busy]);

  function chooseDepartment(next) {
    setDepartment(next);
    setMessages([]);
    setLastDepartment("");
  }

  function startVoiceSearch() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported in this browser. Try Chrome or use typing.");
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    setVoiceError("");
    const recognition = new SpeechRecognition();
    recognition.lang = language === "am" ? "am-ET" : language === "om" ? "om-ET" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results).map((result) => result[0]?.transcript || "").join(" ");
      setDraft(transcript);
    };
    recognition.onerror = (event) => {
      setVoiceError(event.error === "not-allowed" ? "Microphone permission was denied. Allow microphone access in your browser." : "Voice input stopped. Please try again.");
      setListening(false);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setVoiceError("Could not start the microphone. Please try again.");
    }
  }

  function speakText(text) {
    if (!("speechSynthesis" in window)) {
      setVoiceError("Voice playback is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "am" ? "am-ET" : language === "om" ? "om-ET" : "en-US";
    window.speechSynthesis.speak(utterance);
  }

  function readImage(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setVoiceError("Please choose an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setVoiceError("Please choose an image smaller than 4 MB.");
      return;
    }
    setSelectedImage(file);
    setVoiceError("");
  }

  async function sendMessage(value = draft) {
    const question = value.trim();
    if ((!question && !selectedImage) || busy) return;
    if (question.length > 1200) return;
    if (!signedIn) {
      setMessages((items) => [...items, { role: "assistant", content: "Please sign in with your existing MEA BOKO account, then return here to use the secure Central AI." }]);
      return;
    }

    const imageDataUrl = selectedImage ? await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read the selected image."));
      reader.readAsDataURL(selectedImage);
    }).catch((error) => { setVoiceError(error.message); return null; }) : null;
    if (selectedImage && !imageDataUrl) return;
    const visibleUserMessage = { role: "user", content: question || "Please examine this image.", imageUrl: imageDataUrl };
    const nextMessages = [...messages, visibleUserMessage].slice(-12);
    setMessages(nextMessages);
    setDraft("");
    setSelectedImage(null);
    if (fileRef.current) fileRef.current.value = "";
    setVoiceError("");
    setBusy(true);
    setLastDepartment("");

    const requestMessages = nextMessages.map((item, index) => {
      const text = department === "coffee" && index === nextMessages.length - 1
        ? "Coffee Ethiopia specialist department request: " + item.content
        : item.content;
      return {
        role: item.role,
        content: item.imageUrl
          ? [{ type: "input_text", text }, { type: "input_image", image_url: item.imageUrl, detail: "auto" }]
          : text,
      };
    });

    try {
      let data = null;
      let gatewayIssue = null;

      // Route ordinary Super App text requests through the deployed Central AI gateway.
      // Keep image analysis and the separate Coffee specialist on the existing Supabase function.
      if (department === "general" && !visibleUserMessage.imageUrl) {
        try {
          const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
          if (sessionError) throw sessionError;
          const accessToken = sessionData?.session?.access_token;
          if (!accessToken) throw new Error("Your secure session expired. Please sign in again.");

          const response = await fetch("https://mea-boko-marketplace-ai-proxy.meabokocom.workers.dev", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ agent: "general", message: question }),
          });
          const gatewayData = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(gatewayData?.error || `Central AI gateway request failed (${response.status}).`);
          }
          const gatewayReply = gatewayData?.reply || gatewayData?.response || gatewayData?.result?.response;
          if (typeof gatewayReply !== "string" || !gatewayReply.trim()) {
            throw new Error("The Central AI gateway returned no readable reply.");
          }
          data = {
            reply: gatewayReply,
            department: gatewayData?.department || "MEA BOKO CENTRAL AI GATEWAY",
          };
        } catch (error) {
          gatewayIssue = error;
        }
      }

      // Keep ordinary Super App text on the Central Workers AI gateway.
      // Do not silently fall back to the OpenAI-backed Supabase function when the gateway fails,
      // because that provider may have exhausted credits. Image analysis and Coffee requests
      // continue using their existing Supabase route and separate data boundaries.
      if (!data && department === "general" && !visibleUserMessage.imageUrl && gatewayIssue) {
        const reason = typeof gatewayIssue?.message === "string" ? gatewayIssue.message : "Gateway request failed.";
        throw new Error(`MEA BOKO Central AI Gateway unavailable: ${reason} Please try again shortly.`);
      }

      if (!data) {
        const { data: fallbackData, error } = await supabase.functions.invoke("mea-boko-super-ai", {
          body: { messages: requestMessages, language },
        });
        if (error) {
          const fallbackMessage = typeof error?.message === "string" ? error.message : "Existing AI service unavailable.";
          throw new Error(gatewayIssue
            ? `Central Gateway unavailable; existing AI fallback also failed: ${fallbackMessage}`
            : fallbackMessage);
        }
        data = fallbackData;
      }

      const answer = typeof data?.reply === "string" ? data.reply : "";
      if (!answer) throw new Error(data?.error || "The Central AI returned an empty response.");
      setLastDepartment(data?.department || "MEA BOKO SUPER AI");
      setMessages((items) => [...items, {
        role: "assistant",
        content: answer,
        department: data?.department || "MEA BOKO SUPER AI",
      }]);
      if (speakReplies) speakText(answer);
    } catch (error) {
      const message = typeof error?.message === "string" ? error.message : "Central AI is temporarily unavailable.";
      setMessages((items) => [...items, { role: "assistant", content: message }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="central-ai-workspace" aria-label="MEA BOKO Central AI workspace">
      <div className="cai-heading">
        <div>
          <p className="cai-kicker">MEA BOKO · ONE CENTRAL BRAIN</p>
          <h2>Central AI Workspace</h2>
          <p>One secure assistant for the Super App, with Coffee Ethiopia available as a specialist department.</p>
        </div>
        <span className="cai-brain-mark">✦</span>
      </div>

      <div className="cai-department-switch" role="group" aria-label="Choose AI department">
        <button type="button" className={department === "general" ? "selected" : ""} onClick={() => chooseDepartment("general")}>
          <span>✦</span><b>Super App AI</b><small>All MEA BOKO departments</small>
        </button>
        <button type="button" className={department === "coffee" ? "selected coffee-selected" : ""} onClick={() => chooseDepartment("coffee")}>
          <span>☕</span><b>Coffee Ethiopia AI</b><small>Specialist coffee trade assistant</small>
        </button>
      </div>

      <div className="cai-status-row">
        <span className={signedIn ? "cai-status-dot online" : "cai-status-dot"} />
        <span>{checkingSession ? "Checking secure session…" : connection}</span>
        <label className="cai-language">Language
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="en">English</option>
            <option value="am">አማርኛ</option>
            <option value="om">Afaan Oromo</option>
          </select>
        </label>
      </div>

      {!signedIn && !checkingSession && (
        <div className="cai-signin">
          <strong>Sign-in required</strong>
          <span>Use your existing MEA BOKO account to access the protected AI service.</span>
          <a href="#admin">Open Master Admin / Account →</a>
        </div>
      )}

      <div className="cai-chat-window" ref={listRef} aria-live="polite">
        {messages.length === 0 && (
          <div className="cai-welcome">
            <span className="cai-welcome-icon">{department === "coffee" ? "☕" : "✦"}</span>
            <div>
              <b>{department === "coffee" ? "Coffee Ethiopia specialist" : "Welcome to MEA BOKO SUPER AI"}</b>
              <p>{department === "coffee"
                ? "Ask about Ethiopian coffee origins, approved listings, suppliers, buyers and trade inquiries. Coffee records stay in the separate Coffee database."
                : "Ask for business guidance, marketplace support, translations, department coordination or help with MEA BOKO systems."}</p>
            </div>
          </div>
        )}
        {messages.map((item, index) => (
          <div className={"cai-message " + (item.role === "user" ? "from-user" : "from-ai")} key={index}>
            <span className="cai-message-label">{item.role === "user" ? "YOU" : item.department || (department === "coffee" ? "COFFEE SPECIALIST" : "MEA BOKO SUPER AI")}</span>
            {item.imageUrl && <img className="cai-message-image" src={item.imageUrl} alt="Image attached to AI question" />}
            <p>{item.content}</p>
            {item.role === "assistant" && <button type="button" className="cai-speak-message" onClick={() => speakText(item.content)} aria-label="Read this answer aloud">🔊 Listen</button>}
          </div>
        ))}
        {busy && <div className="cai-message from-ai"><span className="cai-message-label">CENTRAL AI</span><p className="cai-thinking">Working on your request…</p></div>}
      </div>

      {messages.length === 0 && (
        <div className="cai-prompts">
          {starterPrompts[department].map((prompt) => (
            <button type="button" key={prompt} disabled={!signedIn || busy} onClick={() => sendMessage(prompt)}>{prompt}</button>
          ))}
        </div>
      )}

      {selectedImage && <div className="cai-image-attachment">
        <img src={URL.createObjectURL(selectedImage)} alt="Selected image preview" />
        <span>{selectedImage.name}</span>
        <button type="button" onClick={() => { setSelectedImage(null); if (fileRef.current) fileRef.current.value = ""; }}>Remove</button>
      </div>}
      <form className="cai-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={1200}
          placeholder={department === "coffee" ? "Ask Coffee Ethiopia AI…" : "Ask MEA BOKO SUPER AI…"}
          aria-label="Message MEA BOKO Central AI" />
        <input ref={fileRef} className="cai-file-input" type="file" accept="image/*" capture="environment"
          aria-label="Take a photo or choose an image" onChange={(event) => readImage(event.target.files?.[0])} />
        <button type="button" className="cai-tool-button" onClick={() => fileRef.current?.click()} disabled={!signedIn || busy} aria-label="Camera or attach image">📷</button>
        <button type="button" className={"cai-tool-button " + (listening ? "is-listening" : "")} onClick={startVoiceSearch} disabled={!signedIn || busy} aria-label="Voice search">{listening ? "■" : "🎙"}</button>
        <button type="submit" disabled={!signedIn || busy || (!draft.trim() && !selectedImage)}>{busy ? "Sending…" : "Send"}</button>
      </form>
      <div className="cai-voice-settings">
        <label><input type="checkbox" checked={speakReplies} onChange={(event) => setSpeakReplies(event.target.checked)} /> Read AI replies aloud</label>
        {listening && <span>Listening… speak now</span>}
        {voiceError && <span role="status">{voiceError}</span>}
      </div>
      <div className="cai-footnote">
        <span>Secure server-side AI · No API keys in the browser</span>
        <a href="https://meaboko92.github.io/COFDEE-MARKET-ETHIOPIA-/" target="_blank" rel="noreferrer">Open separate Coffee app ↗</a>
      </div>
      {lastDepartment && <p className="cai-route-note">Last response handled by: <b>{lastDepartment}</b></p>}
    </section>
  );
}
