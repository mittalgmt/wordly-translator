// import React, { useState } from "react";

// const TextTranslator = () => {
//   const [inputText, setInputText] = useState("");
//   const [translatedText, setTranslatedText] = useState("");
//   const [selectedLanguage, setSelectedLanguage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleTranslate = async () => {
//     if (!selectedLanguage) {
//       setError("⚠️ Please select a target language.");
//       return;
//     }

//     setError("");
//     setLoading(true);
//     setTranslatedText("");

//     try {
//       const response = await fetch("http://127.0.0.1:8000/api/translate/text/", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ text: inputText, target_lang: selectedLanguage }),
//       });

//       const data = await response.json();
//       setTranslatedText(data.translated_text || "Translation unavailable.");
//     } catch (error) {
//       console.error("Translation error:", error);
//       setError("❌ Error translating text. Please try again.");
//     }

//     setLoading(false);
//   };

//   const handleClear = () => {
//     setInputText("");
//     setTranslatedText("");
//     setSelectedLanguage("");
//     setError("");
//   };

//   return (
//     <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
//       <div className="w-full max-w-4xl p-10 bg-gray-900 text-white rounded-xl shadow-2xl border border-purple-500">
//         <h1 className="text-4xl font-bold text-center text-purple-400 mb-8">
//           Text Translator 🌍
//         </h1>

//         <div className="flex flex-col md:flex-row justify-between gap-6">
//           {/* Input Text Area */}
//           <textarea
//             className="w-full md:w-1/2 p-4 border border-purple-500 rounded-lg bg-black text-white h-48 resize-none"
//             placeholder="Enter Text..."
//             value={inputText}
//             onChange={(e) => setInputText(e.target.value)}
//           ></textarea>

//           {/* Translated Text Area */}
//           <textarea
//             className="w-full md:w-1/2 p-4 border border-purple-500 rounded-lg bg-black text-white h-48 resize-none"
//             placeholder="Translated Text..."
//             value={translatedText}
//             readOnly
//           ></textarea>
//         </div>

//         {/* Error Message */}
//         {error && <p className="text-red-500 text-center mt-4">{error}</p>}

//         <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-4">
//           {/* Translate Button */}
//           <button
//             className={`px-6 py-2 font-bold rounded-lg transition ${
//               loading
//                 ? "bg-gray-500 cursor-not-allowed"
//                 : "bg-purple-500 hover:bg-purple-400 text-black"
//             }`}
//             onClick={handleTranslate}
//             disabled={loading}
//           >
//             {loading ? "Translating..." : "Translate"}
//           </button>

//           {/* Language Selection Dropdown */}
//           <select
//             className="p-2 border border-purple-500 bg-black text-white rounded-lg"
//             value={selectedLanguage}
//             onChange={(e) => setSelectedLanguage(e.target.value)}
//           >
//             <option value="">🌐 Select Language</option>
//             <option value="hi">🇮🇳 Hindi</option>
//             <option value="fr">🇫🇷 French</option>
//             <option value="es">🇪🇸 Spanish</option>
//             <option value="de">🇩🇪 German</option>
//           </select>

//           {/* Clear Button */}
//           <button
//             className="px-6 py-2 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 transition"
//             onClick={handleClear}
//           >
//             Clear
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TextTranslator;
import React, { useState } from "react";

const TextTranslator = () => {
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLanguage, setSourceLanguage] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleTranslate = async () => {
    if (!sourceLanguage || !targetLanguage) {
      setError("⚠️ Please select both source and target languages.");
      return;
    }

    if (!inputText.trim()) {
      setError("⚠️ Please enter some text to translate.");
      return;
    }

    setError("");
    setLoading(true);
    setTranslatedText("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/translate/text/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: inputText,
          source_lang: sourceLanguage,
          target_lang: targetLanguage,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        setTranslatedText(data.translated_text || "Translation unavailable.");
      } else {
        setError(data.error || "❌ Error translating text.");
      }
    } catch (err) {
      console.error(err);
      setError("❌ Network or server error.");
    }

    setLoading(false);
  };

  const handleClear = () => {
    setInputText("");
    setTranslatedText("");
    setSourceLanguage("");
    setTargetLanguage("");
    setError("");
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
      <div className="w-full max-w-4xl p-10 bg-gray-900 text-white rounded-xl shadow-2xl border border-purple-500">
        <h1 className="text-4xl font-bold text-center text-purple-400 mb-8">
          Text Translator 🌍
        </h1>

        <div className="flex flex-col md:flex-row justify-between gap-6">
          <textarea
            className="w-full md:w-1/2 p-4 border border-purple-500 rounded-lg bg-black text-white h-48 resize-none"
            placeholder="Enter Text..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
          ></textarea>

          <textarea
            className="w-full md:w-1/2 p-4 border border-purple-500 rounded-lg bg-black text-white h-48 resize-none"
            placeholder="Translated Text..."
            value={translatedText}
            readOnly
          ></textarea>
        </div>

        {error && <p className="text-red-500 text-center mt-4">{error}</p>}

        <div className="flex flex-col md:flex-row justify-between items-center mt-6 gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <select
              className="p-2 border border-purple-500 bg-black text-white rounded-lg"
              value={sourceLanguage}
              onChange={(e) => setSourceLanguage(e.target.value)}
            >
              <option value="">🌐 Source Language</option>
              <option value="en">🇺🇸 English</option>
              <option value="fr">🇫🇷 French</option>
              <option value="es">🇪🇸 Spanish</option>
              <option value="hi">🇮🇳 Hindi</option>
              <option value="de">🇩🇪 German</option>
            </select>

            <select
              className="p-2 border border-purple-500 bg-black text-white rounded-lg"
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value)}
            >
              <option value="">🌐 Target Language</option>
              <option value="hi">🇮🇳 Hindi</option>
              <option value="fr">🇫🇷 French</option>
              <option value="es">🇪🇸 Spanish</option>
              <option value="de">🇩🇪 German</option>
            </select>
          </div>

          <button
            className={`px-6 py-2 font-bold rounded-lg transition ${
              loading
                ? "bg-gray-500 cursor-not-allowed"
                : "bg-purple-500 hover:bg-purple-400 text-black"
            }`}
            onClick={handleTranslate}
            disabled={loading}
          >
            {loading ? "Translating..." : "Translate"}
          </button>

          <button
            className="px-6 py-2 bg-gray-600 text-white font-bold rounded-lg hover:bg-gray-500 transition"
            onClick={handleClear}
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default TextTranslator;
