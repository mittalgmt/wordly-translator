// import { useTranslation } from '../context/TranslationContext';

// const languages = [
//   { code: 'en', name: 'English' },
//   { code: 'hi', name: 'हिन्दी (Hindi)' },
//   { code: 'es', name: 'Español (Spanish)' },
//   { code: 'fr', name: 'Français (French)' },
//   { code: 'ar', name: 'العربية (Arabic)' },
//   { code: 'zh-cn', name: '中文 (Chinese Simplified)' },
// ];

// const LanguageSelector = () => {
//   const { targetLang, setTargetLang } = useTranslation();

//   return (
//     <div className="mb-4">
//       <label htmlFor="language-select" className="block text-sm font-semibold text-purple-300 mb-2">
//         Translation Language
//       </label>
//       <select
//         id="language-select"
//         value={targetLang}
//         onChange={(e) => setTargetLang(e.target.value)}
//         className="w-full bg-gray-800 text-white border border-purple-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
//       >
//         {languages.map((lang) => (
//           <option key={lang.code} value={lang.code} className="bg-gray-800 text-white">
//             {lang.name}
//           </option>
//         ))}
//       </select>
//     </div>
//   );
// };

// export default LanguageSelector;
import { useTranslation } from '../context/TranslationContext';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिन्दी (Hindi)' },
  { code: 'es', name: 'Español (Spanish)' },
  { code: 'fr', name: 'Français (French)' },
  { code: 'ar', name: 'العربية (Arabic)' },
  { code: 'zh-cn', name: '中文 (Chinese Simplified)' },
];

const LanguageSelector = () => {
  const { targetLang, setTargetLang } = useTranslation();

  return (
    <div className="mb-4">
      <label htmlFor="language-select" className="block text-sm font-semibold text-purple-300 mb-2">
        Translation Language
      </label>
      <select
        id="language-select"
        value={targetLang}
        onChange={(e) => setTargetLang(e.target.value)}
        className="w-full bg-gray-800 text-white border border-purple-500 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-600"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code} className="bg-gray-800 text-white">
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
