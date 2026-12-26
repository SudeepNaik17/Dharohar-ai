import { Link } from 'react-router-dom';
import { Landmark, Globe, BookOpen, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-navy-950 text-ivory-200 border-t border-navy-800/80">
      <div className="container py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gold-500 flex items-center justify-center">
              <Landmark className="h-5 w-5 text-navy-950" />
            </div>
            <div>
              <span className="font-display text-lg font-bold text-ivory-50">{t.brand.name}</span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-gold-400">
                Digital Heritage Archive
              </span>
            </div>
          </Link>
          <p className="text-sm text-navy-200 leading-relaxed max-w-xs">{t.footer.about}</p>
          <div className="flex items-center gap-3 pt-1 text-xs text-navy-300">
            <span className="inline-flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-gold-400" /> EN • ಕನ್ನಡ • हिन्दी
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-400 mb-4">
            {t.footer.explore}
          </h4>
          <ul className="space-y-2.5 text-sm text-navy-200">
            <li><Link to="/discover" className="hover:text-gold-300 transition-colors">Heritage Discovery</Link></li>
            <li><Link to="/map" className="hover:text-gold-300 transition-colors">Interactive Heritage Map</Link></li>
            <li><Link to="/stories" className="hover:text-gold-300 transition-colors">Cultural Stories & Festivals</Link></li>
            <li><Link to="/search" className="hover:text-gold-300 transition-colors">Global Archive Search</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-400 mb-4">
            {t.footer.resources}
          </h4>
          <ul className="space-y-2.5 text-sm text-navy-200">
            <li><Link to="/archive" className="hover:text-gold-300 transition-colors">Digital Archive & Manuscripts</Link></li>
            <li><Link to="/discover?category=temples-and-architecture" className="hover:text-gold-300 transition-colors">Temples & Architecture</Link></li>
            <li><Link to="/discover?category=dance-forms" className="hover:text-gold-300 transition-colors">Classical & Folk Arts</Link></li>
            <li><Link to="/stories?type=FESTIVAL" className="hover:text-gold-300 transition-colors">Regional Festivals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-gold-400 mb-4">
            {t.footer.community}
          </h4>
          <ul className="space-y-2.5 text-sm text-navy-200">
            <li><Link to="/contribute" className="hover:text-gold-300 transition-colors">Submit a Heritage Record</Link></li>
            <li><Link to="/register" className="hover:text-gold-300 transition-colors">Join as Contributor</Link></li>
            <li><Link to="/dashboard" className="hover:text-gold-300 transition-colors">Personal Dashboard</Link></li>
            <li className="flex items-center gap-1.5 pt-2 text-xs text-navy-300">
              <ShieldCheck className="h-4 w-4 text-sage-400 shrink-0" />
              Editorial review required before publishing.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-navy-800/80">
        <div className="container py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy-300">
          <p>© {new Date().getFullYear()} Dharohar Portal. {t.footer.rights}</p>
          <p className="inline-flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-gold-400" />
            Demonstration records are clearly labeled for transparency.
          </p>
        </div>
      </div>
    </footer>
  );
}
