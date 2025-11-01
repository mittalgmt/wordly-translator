import React, { useState } from "react";
import { FaUpload, FaCheckCircle, FaSpinner, FaDownload } from "react-icons/fa";

const DocumentTranslator = () => {
  const [file, setFile] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const SUPPORTED_LANGUAGES = [
    { code: "en", name: "English" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "hi", name: "Hindi" },
  ];

  const handleFileChange = (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    const validTypes = ["application/pdf", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "text/csv"];
    
    if (!validTypes.includes(uploadedFile.type)) {
      setError("Unsupported file format. Allowed: PDF, DOCX, TXT, CSV.");
      setFile(null);
      return;
    }

    setFile(uploadedFile);
    setStatusMessage("File Ready ✅");
    setError("");
    setDownloadUrl(null); // Reset previous download
  };

  const uploadFile = async () => {
    if (!file || !selectedLanguage) {
      setError("Please select a file and target language.");
      return;
    }

    setStatusMessage("Uploading & Translating...");
    setProgress(10);
    setError("");
    setIsLoading(true);
    setDownloadUrl(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("target_lang", selectedLanguage);

    try {
      const response = await fetch("http://localhost:8000/api/translate/document/", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Translation failed. Please try again.");
      }

      // Convert response to blob and create a download URL
      const blob = await response.blob();
      const fileUrl = URL.createObjectURL(blob);
      setDownloadUrl(fileUrl);

      setStatusMessage("Translation Completed ✅ Click below to download.");
    } catch (error) {
      setError(error.message);
      setStatusMessage("");
    } finally {
      setProgress(100);
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-black via-purple-900 to-black p-5">
      <div className="w-full max-w-3xl p-8 bg-gray-800 text-white rounded-xl shadow-2xl border border-purple-500">
        <h2 className="text-4xl font-bold text-center text-purple-400 mb-6">Document Translator</h2>

        <div className="bg-gray-900 p-6 rounded-lg shadow-md">
          {error && <div className="mb-4 p-3 bg-red-800 text-red-200 rounded-lg">{error}</div>}

          <div className="border-2 border-dashed border-purple-500 p-6 rounded-lg text-center">
            <p className="text-gray-400 mb-2">
              {file ? <span className="text-green-400 font-semibold">{file.name}</span> : "Supported formats: PDF, DOCX, TXT, CSV"}
            </p>
            
            <label className="cursor-pointer px-4 py-2 bg-purple-500 text-gray-900 font-bold rounded-md flex items-center gap-2 mx-auto w-fit">
              <FaUpload /> Upload
              <input type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.docx,.txt,.csv" />
            </label>
            
            {statusMessage && (
              <div className="mt-4 flex items-center justify-center gap-2 text-purple-300">
                {isLoading ? <FaSpinner className="animate-spin" /> : <FaCheckCircle />} {statusMessage}
              </div>
            )}
            
            <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
              <div className="bg-purple-500 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="flex justify-between items-center mt-6 gap-4">
            <button
              className={`px-6 py-2 font-bold rounded-lg flex-1 transition ${!selectedLanguage || isLoading ? "bg-gray-600 cursor-not-allowed text-gray-300" : "bg-purple-500 text-gray-900 hover:bg-purple-400"}`}
              onClick={uploadFile}
              disabled={!selectedLanguage || isLoading}
            >
              {isLoading ? <div className="flex items-center gap-2"><FaSpinner className="animate-spin" /> Translating...</div> : "Translate"}
            </button>
            
            <select
              className="p-2 border border-purple-500 bg-gray-900 text-white rounded-lg flex-1"
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
            >
              <option value="">Select Target Language</option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>

          {downloadUrl && (
            <div className="mt-6 text-center">
              <a
                href={downloadUrl}
                download={`translated_document.${file.name.split('.').pop()}`}
                className="inline-flex items-center px-5 py-2 bg-green-500 text-gray-900 font-bold rounded-lg hover:bg-green-400"
              >
                <FaDownload className="mr-2" /> Download Translated File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentTranslator;
