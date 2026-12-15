// The language menu in the public site bar: a button that opens a short list of languages.
import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../contexts/I18nContext';

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
];

export function LanguageToggle() {
  const { language, setLanguage, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  const currentLang = languages.find(l => l.code === language) || languages[0];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Escape closes the list. Closing removes the focused item, so focus goes back to the button.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setIsOpen(false); toggle.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen]);

  return (
    <div
      className="relative"
      ref={dropdownRef}
      // Tabbing past the last language closes the list, so it does not cover the page.
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setIsOpen(false); }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={isOpen}
        aria-controls="language-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-gray-300 
                   transition-colors duration-150 text-sm font-medium"
      >
        <span className="sr-only">{t('nav.language')}: <span lang={currentLang.code}>{currentLang.name}</span></span>
        <span aria-hidden>{currentLang.flag}</span>
        <span className="hidden sm:inline">{currentLang.code.toUpperCase()}</span>
        <svg aria-hidden className="w-3 h-3 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div id="language-menu" className="absolute end-0 top-full mt-1 w-40 bg-white rounded-xl shadow-xl border border-gray-100 
                        overflow-hidden z-50 animate-fade-in">
          <div className="max-h-60 overflow-y-auto py-1">
            {languages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                lang={lang.code}
                aria-current={lang.code === language ? 'true' : undefined}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                  toggle.current?.focus();
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm hover:bg-gray-50 
                           transition-colors duration-100 ${
                             lang.code === language ? 'bg-red-50 text-[#C41E3A] font-medium' : 'text-gray-700'
                           }`}
              >
                <span aria-hidden className="text-base">{lang.flag}</span>
                <span>{lang.name}</span>
                {lang.code === language && (
                  <svg aria-hidden className="w-4 h-4 ms-auto text-[#C41E3A]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
