import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Image as ImageIcon,
  Palette,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

interface AIConceptResult {
  title: string;
  summary: string;
  silhouetteNotes: string;
  fabricRecommendation: string;
  patternDetail: string;
  occasionFit: string;
  palette: { name: string; hex: string }[];
  stylingTips: string[];
  searchKeywords: string[];
}

const STYLE_DIRECTIONS = ['Casual', 'Formal', 'Traditional', 'Luxury', 'Streetwear'] as const;
const SEASONS = ['Summer', 'Winter', 'Wedding', 'Festival', 'Party Wear', 'All-Season'] as const;
const FABRIC_OPTIONS = [
  'Belgian Flax Linen & Organic Cotton',
  '19-Momme Mulberry Silk & Tested Zari',
  'Merino Wool & Cashmere Herringbone',
  '260 GSM Heavyweight Supima Jersey',
  '13oz Japanese Selvedge Indigo Denim',
];
const PATTERN_OPTIONS = [
  'Minimalist Architectural Solid',
  'Fine Bengal Stripe',
  'Heritage Tartan Check',
  'Botanical Block Print',
  'Handwoven Zari Brocade',
  'Distressed Vintage Denim Wash',
];

export const AIStudioPage: React.FC = () => {
  const { products, navigate, pushToast } = useStore();

  const [aiStatus, setAiStatus] = useState<{
    checked: boolean;
    configured: boolean;
    textModel: string;
    imageModel: string;
  }>({ checked: false, configured: false, textModel: 'gemini-4-hydrogen', imageModel: 'gemini-3.1-flash-lite-image' });

  const [department, setDepartment] = useState<'Men' | 'Women' | 'Kids'>('Women');
  const [style, setStyle] = useState<(typeof STYLE_DIRECTIONS)[number]>('Luxury');
  const [garmentType, setGarmentType] = useState('Asymmetric Evening Midi Dress');
  const [fabric, setFabric] = useState(FABRIC_OPTIONS[1]);
  const [colorTheme, setColorTheme] = useState('Emerald Jade & Champagne Gold');
  const [pattern, setPattern] = useState(PATTERN_OPTIONS[0]);
  const [season, setSeason] = useState<(typeof SEASONS)[number]>('Party Wear');
  const [notes, setNotes] = useState('');

  const [generatingConcept, setGeneratingConcept] = useState(false);
  const [generatingImage, setGeneratingImage] = useState(false);
  const [concept, setConcept] = useState<AIConceptResult | null>(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState('');
  const [imageErrorMsg, setImageErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/ai/status')
      .then((r) => r.json())
      .then((data) => {
        setAiStatus({
          checked: true,
          configured: Boolean(data.configured),
          textModel: data.textModel || 'gemini-4-hydrogen',
          imageModel: data.imageModel || 'gemini-3.1-flash-lite-image',
        });
      })
      .catch(() => {
        setAiStatus((prev) => ({ ...prev, checked: true, configured: false }));
      });
  }, []);

  const handleGenerateConcept = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setImageErrorMsg('');
    setGeneratingConcept(true);
    try {
      const res = await fetch('/api/ai/design-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department,
          style,
          garmentType,
          fabric,
          colorTheme,
          pattern,
          season,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to generate AI fashion concept.');
        return;
      }
      setConcept(data.concept);
      setGeneratedImageUrl('');
      pushToast('Couture AI concept generated.', 'success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error calling AI Fashion Studio.');
    } finally {
      setGeneratingConcept(false);
    }
  };

  const handleGenerateImage = async () => {
    setImageErrorMsg('');
    setGeneratingImage(true);
    try {
      const res = await fetch('/api/ai/design-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: concept?.title || garmentType,
          department,
          style,
          fabric: concept?.fabricRecommendation || fabric,
          colorTheme,
          pattern,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setImageErrorMsg(
          data.error || 'Unable to generate garment visualization. Confirm Gemini image model billing/key.'
        );
        return;
      }
      setGeneratedImageUrl(data.dataUrl);
      pushToast('Editorial garment visual rendered.', 'success');
    } catch (err) {
      setImageErrorMsg(err instanceof Error ? err.message : 'Network error rendering garment image.');
    } finally {
      setGeneratingImage(false);
    }
  };

  const matchedCatalogPieces = useMemo(() => {
    const deptKey = department.toLowerCase();
    const keywords = concept?.searchKeywords?.map((k) => k.toLowerCase()) || [
      garmentType.toLowerCase().split(' ')[0],
      season.toLowerCase(),
    ];

    const scored = products
      .filter((p) => p.department === deptKey)
      .map((p) => {
        const hay = `${p.name} ${p.category} ${p.subcategory || ''} ${p.fabric} ${p.seasonalEdit || ''}`.toLowerCase();
        let score = 0;
        for (const kw of keywords) {
          if (kw && hay.includes(kw)) score += 3;
        }
        if (p.seasonalCollections?.some((s) => s.toLowerCase() === season.toLowerCase())) {
          score += 2;
        }
        return { p, score };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 4).map((s) => s.p);
  }, [products, department, concept, garmentType, season]);

  return (
    <div className="bg-white min-h-[80vh]">
      {/* Dark Studio Hero */}
      <section className="bg-[#0F0F10] text-white border-b border-[#C6A76E]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C6A76E] font-semibold mb-2 inline-flex items-center gap-2">
              <Wand2 className="w-3.5 h-3.5" />
              <span>Fashion Hub Generative Design Lab</span>
            </p>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold text-white mb-2">
              AI Fashion Design Studio
            </h1>
            <p className="text-sm text-neutral-300 leading-relaxed">
              Generate bespoke garment silhouettes, explore fabric and textile combinations, test seasonal palettes, and discover matching pieces directly in our catalog.
            </p>
          </div>
          {aiStatus.checked && (
            <div className="text-xs text-neutral-400 border border-white/15 bg-[#1D1D1F] px-4 py-2.5">
              Engine:{' '}
              <span className={aiStatus.configured ? 'text-[#C6A76E] font-semibold' : 'text-amber-400 font-semibold'}>
                {aiStatus.configured ? 'Live Server Gemini Connected' : 'API Key Not Configured'}
              </span>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Design Brief Controls */}
          <form
            onSubmit={(e) => void handleGenerateConcept(e)}
            className="lg:col-span-5 border border-neutral-200 bg-[#FAF9F7] p-6 lg:p-8 space-y-5"
          >
            <h2 className="font-display text-2xl font-semibold text-neutral-950">
              Compose Garment Brief
            </h2>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-2">
                Department
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Men', 'Women', 'Kids'] as const).map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => {
                      setDepartment(dept);
                      setGarmentType(
                        dept === 'Men'
                          ? 'Tailored Mandarin Bandhgala Jacket'
                          : dept === 'Women'
                          ? 'Asymmetric Mulberry Silk Midi Dress'
                          : 'Organic Chanderi Celebration Set'
                      );
                    }}
                    className={`py-2.5 text-xs font-semibold uppercase tracking-wider border transition-colors cursor-pointer ${
                      department === dept
                        ? 'bg-[#0F0F10] text-[#C6A76E] border-[#0F0F10]'
                        : 'bg-white text-neutral-700 border-neutral-300'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-2">
                Style Direction
              </label>
              <div className="flex flex-wrap gap-2">
                {STYLE_DIRECTIONS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStyle(st)}
                    className={`px-3.5 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      style === st
                        ? 'bg-[#0F0F10] text-white border-[#0F0F10]'
                        : 'bg-white text-neutral-700 border-neutral-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                Garment Silhouette / Piece
              </label>
              <input
                type="text"
                required
                value={garmentType}
                onChange={(e) => setGarmentType(e.target.value)}
                placeholder="e.g. Double-Breasted Wool Blazer or Banarasi Lehenga"
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                  Fabric Combination
                </label>
                <select
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  className="w-full px-3 py-2.5 bg-white border border-neutral-300 text-xs focus:outline-none focus:border-neutral-950"
                >
                  {FABRIC_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                  Seasonal Capsule
                </label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value as (typeof SEASONS)[number])}
                  className="w-full px-3 py-2.5 bg-white border border-neutral-300 text-xs focus:outline-none focus:border-neutral-950"
                >
                  {SEASONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                Pattern &amp; Surface Texture
              </label>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-neutral-300 text-xs focus:outline-none focus:border-neutral-950"
              >
                {PATTERN_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                Color Palette Theme
              </label>
              <input
                type="text"
                value={colorTheme}
                onChange={(e) => setColorTheme(e.target.value)}
                placeholder="e.g. Obsidian Black, Ivory & Burnished Gold"
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-800 mb-1.5">
                Atelier Styling Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add tailoring preferences, sleeve details, or occasion mood..."
                className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-neutral-950"
              />
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={generatingConcept}
              className="w-full py-3.5 bg-[#0F0F10] hover:bg-[#8A6C3A] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {generatingConcept ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating Couture Concept...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[#C6A76E]" />
                  <span>Generate Design Blueprint</span>
                </>
              )}
            </button>
          </form>

          {/* Right: Live AI Output Stage */}
          <div className="lg:col-span-7 space-y-6">
            {!concept && !generatedImageUrl ? (
              <div className="border border-neutral-200 bg-[#FAF9F7] p-10 lg:p-14 text-center space-y-4">
                <div className="w-12 h-12 mx-auto bg-[#0F0F10] text-[#C6A76E] flex items-center justify-center">
                  <Palette className="w-6 h-6" />
                </div>
                <h2 className="font-display text-3xl font-semibold text-neutral-950">
                  Design Your Signature Piece
                </h2>
                <p className="text-sm text-neutral-600 max-w-md mx-auto leading-relaxed">
                  Select a department, style direction, fabric blend, and color story on the left, then generate a structured couture specification or render an editorial garment lookbook preview.
                </p>
              </div>
            ) : (
              <div className="border border-neutral-200 bg-white p-6 lg:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-neutral-200">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[#8A6C3A] font-semibold mb-1">
                      {department} &middot; {style} &middot; {season}
                    </p>
                    <h2 className="font-display text-3xl font-semibold text-neutral-950">
                      {concept?.title || garmentType}
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={generatingImage}
                    onClick={() => void handleGenerateImage()}
                    className="px-5 py-2.5 bg-[#C6A76E] text-[#0F0F10] hover:bg-[#0F0F10] hover:text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    {generatingImage ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Rendering Lookbook...</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>Render Garment Visual</span>
                      </>
                    )}
                  </button>
                </div>

                {imageErrorMsg && (
                  <div className="p-3.5 bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{imageErrorMsg}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {generatedImageUrl && (
                    <div className="md:col-span-5 aspect-[3/4] border border-neutral-200 bg-[#F4F4F2] overflow-hidden">
                      <img
                        src={generatedImageUrl}
                        alt={concept?.title || garmentType}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {concept && (
                    <div className={`${generatedImageUrl ? 'md:col-span-7' : 'md:col-span-12'} space-y-5`}>
                      <p className="text-sm text-neutral-700 leading-relaxed">{concept.summary}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FAF9F7] p-4 border border-neutral-200">
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-neutral-900 mb-1">
                            Silhouette Construction
                          </p>
                          <p className="text-neutral-600 leading-relaxed">{concept.silhouetteNotes}</p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-neutral-900 mb-1">
                            Textile Specification
                          </p>
                          <p className="text-neutral-600 leading-relaxed">{concept.fabricRecommendation}</p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-neutral-900 mb-1">
                            Pattern &amp; Finish
                          </p>
                          <p className="text-neutral-600 leading-relaxed">{concept.patternDetail}</p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-neutral-900 mb-1">
                            Occasion Guidance
                          </p>
                          <p className="text-neutral-600 leading-relaxed">{concept.occasionFit}</p>
                        </div>
                      </div>

                      {concept.palette && concept.palette.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2">
                            Recommended Swatches
                          </p>
                          <div className="flex flex-wrap gap-3">
                            {concept.palette.map((sw) => (
                              <div
                                key={sw.name}
                                className="inline-flex items-center gap-2 border border-neutral-200 px-3 py-1.5 text-xs"
                              >
                                <span
                                  className="w-4 h-4 rounded-full border border-neutral-300"
                                  style={{ backgroundColor: sw.hex }}
                                />
                                <span className="font-medium text-neutral-900">{sw.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {concept.stylingTips && concept.stylingTips.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-2">
                            Stylist Pairing Notes
                          </p>
                          <ul className="space-y-1.5 text-xs text-neutral-700 list-disc pl-4">
                            {concept.stylingTips.map((tip, idx) => (
                              <li key={idx}>{tip}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Matching Live Catalog Pieces */}
            <div className="pt-4">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#8A6C3A] font-semibold">
                    Shop Similar Atelier Pieces
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-neutral-950">
                    Closest Catalog Matches ({department})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(department.toLowerCase() as 'men' | 'women' | 'kids')}
                  className="text-xs font-semibold uppercase tracking-wider text-neutral-900 hover:text-[#8A6C3A] inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Full {department} Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {matchedCatalogPieces.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
