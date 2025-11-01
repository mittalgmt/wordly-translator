import React, { useState, useEffect } from "react";
import { FaPlay, FaCheckCircle, FaMicrophone, FaSpinner, FaTimesCircle } from "react-icons/fa";

const TextToAudio = () => {
  const [text, setText] = useState("");
  const [audioUrls, setAudioUrls] = useState({ original: null, translated: null });
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("es");

  useEffect(() => {
    if (audioUrls.original) {
      const element = document.getElementById("audioPlayers");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [audioUrls]);

  const handleTextChange = (e) => {
    setText(e.target.value);
  };

  const generateAudio = async () => {
    const validLanguages = ["en", "es", "fr","hi"];
    if (!validLanguages.includes(sourceLang) || !validLanguages.includes(targetLang)) {
      setStatus("Invalid language selection");
      return;
    }

    if (!text) {
      setStatus("Please enter text and select languages.");
      return;
    }

    setStatus("Generating Audio...");
    setProgress(10);

    try {
      const response = await fetch("http://localhost:8000/api/translate/text-to-speech/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          source_lang: sourceLang,
          target_lang: targetLang,
        }),
      });

      // Check for API errors
      const contentType = response.headers.get("content-type");
      if (!response.ok) {
        const errorMessage = contentType.includes("application/json")
          ? (await response.json()).error
          : await response.text();
        throw new Error(errorMessage || "Failed to generate audio.");
      }

      const data = await response.json();

      const playAudio = (url) =>
        new Promise((resolve) => {
          const audio = new Audio(`http://localhost:8000${url}`);
          audio.play();
          audio.onended = resolve;
        });

      setProgress(70);
      await playAudio(data.original_audio);
      await playAudio(data.translated_audio);

      setAudioUrls({
        original: `http://localhost:8000${data.original_audio}`,
        translated: `http://localhost:8000${data.translated_audio}`,
      });

      setStatus("Audio Ready ✅");
      setProgress(100);
    } catch (error) {
      console.error("Error generating audio:", error);
      setStatus(error.message);
      setProgress(0);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
      <div className="relative w-full max-w-3xl p-10 bg-gray-900 text-white rounded-2xl shadow-xl border border-purple-500">
        <h2 className="text-5xl font-bold text-center text-purple-400 mb-6 flex items-center justify-center gap-3">
          <FaMicrophone className="text-purple-500" />
          Text To Audio
        </h2>

        <textarea
          className="w-full p-4 bg-gray-800 text-white rounded-lg border border-purple-500 min-h-[120px] focus:outline-none shadow-md"
          placeholder="Enter text to convert to audio..."
          value={text}
          onChange={handleTextChange}
        />

        <div className="flex justify-center items-center gap-4 mt-6">
          <select
            className="p-2 border border-purple-500 bg-gray-900 text-white rounded-lg"
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
          >
            <option value="en">English</option>
          </select>

          <span className="text-purple-400">→</span>

          <select
            className="p-2 border border-purple-500 bg-gray-900 text-white rounded-lg"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
          >
            <option value="es">Spanish</option>
            <option value="hi">Hindi</option>
            <option value="fr">French</option>
          </select>
        </div>

        {status && (
          <p
            className={`text-sm mt-3 flex items-center justify-center gap-2 font-bold ${
              status.includes("✅") ? "text-green-400" : "text-red-400"
            }`}
          >
            {status.includes("✅") ? <FaCheckCircle className="animate-pulse" /> : <FaTimesCircle />}
            {status}
          </p>
        )}

        {progress > 0 && (
          <div className="w-full bg-gray-700 rounded-full h-3 mt-4 overflow-hidden">
            <div
              className="bg-purple-500 h-3 rounded-full transition-all animate-pulse"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        )}

        <div className="flex justify-center mt-6">
          <button
            className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg shadow-md hover:bg-purple-500 transition transform hover:scale-105 disabled:bg-gray-700"
            onClick={generateAudio}
            disabled={progress > 0 && progress < 100}
          >
            {progress > 0 && progress < 100 ? (
              <span className="flex items-center gap-2">
                <FaSpinner className="animate-spin" />
                Processing...
              </span>
            ) : (
              "Convert & Translate"
            )}
          </button>
        </div>

        {audioUrls.original && (
          <div id="audioPlayers" className="mt-8 space-y-4">
            <div className="bg-gray-800 p-4 rounded-xl border border-purple-500 shadow-md">
              <h3 className="font-bold text-lg text-purple-400 flex items-center gap-2 mb-3">
                <FaPlay className="text-purple-500" />
                Original Audio ({sourceLang})
              </h3>
              <audio controls className="w-full">
                <source src={audioUrls.original} type="audio/mpeg" />
              </audio>
            </div>

            <div className="bg-gray-800 p-4 rounded-xl border border-purple-500 shadow-md">
              <h3 className="font-bold text-lg text-purple-400 flex items-center gap-2 mb-3">
                <FaPlay className="text-purple-500" />
                Translated Audio ({targetLang})
              </h3>
              <audio controls className="w-full">
                <source src={audioUrls.translated} type="audio/mpeg" />
              </audio>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TextToAudio;
