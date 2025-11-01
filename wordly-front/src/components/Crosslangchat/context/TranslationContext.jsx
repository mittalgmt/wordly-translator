// import { createContext, useContext, useState, useEffect } from 'react';

// const TranslationContext = createContext();

// export const TranslationProvider = ({ children }) => {
//     const [targetLang, setTargetLang] = useState(() => {
//         return localStorage.getItem('preferredLang') || 'en';
//     });

//     useEffect(() => {
//         localStorage.setItem('preferredLang', targetLang);
//     }, [targetLang]);

//     return (
//         <TranslationContext.Provider value={{ targetLang, setTargetLang }}>
//             {children}
//         </TranslationContext.Provider>
//     );
// };

// export const useTranslation = () => useContext(TranslationContext);
import { createContext, useContext, useState, useEffect } from 'react';

const TranslationContext = createContext();

export const TranslationProvider = ({ children }) => {
    const [targetLang, setTargetLang] = useState(() => {
        return localStorage.getItem('preferredLang') || 'en';
    });

    useEffect(() => {
        localStorage.setItem('preferredLang', targetLang);
    }, [targetLang]);

    return (
        <TranslationContext.Provider value={{ targetLang, setTargetLang }}>
            {children}
        </TranslationContext.Provider>
    );
};

export const useTranslation = () => useContext(TranslationContext);
