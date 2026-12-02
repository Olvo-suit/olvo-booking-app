import React, { useState, useEffect, useRef } from 'react';
import { Phone, Calendar, ChevronRight, CheckCircle2, Sparkles, MessageCircle, ArrowLeft, Scissors, ShoppingBag } from 'lucide-react';

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (options: {
        url: string;
        parentElement: HTMLElement;
        prefill?: {
          name?: string;
          email?: string;
          customAnswers?: {
            a1?: string;
          };
        };
      }) => void;
    };
  }
}

export default function App() {
  // 画面ステップ管理: 'entry'（メニュー・名前・電話） -> 'calendar'（埋め込みカレンダー） -> 'survey'（詳細ヒアリング） -> 'completed'（完了・LINE）
  const [step, setStep] = useState<'entry' | 'calendar' | 'survey' | 'completed'>('entry');

  // 来店コース選択: 'order'（新規オーダー120分） | 'fitting'（お受け取り15分）
  const [bookingType, setBookingType] = useState<'order' | 'fitting'>('order');

  // 1段階目（予約前）：お名前・お電話番号
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');

  // 2段階目（予約後・オーダー時のみ）：詳細ヒアリング回答データ
  const [purpose, setPurpose] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [topSize, setTopSize] = useState('');
  const [bottomSize, setBottomSize] = useState('');
  const [scene, setScene] = useState<string[]>([]);
  const [dateStr, setDateStr] = useState('');
  const [requests, setRequests] = useState('');
  const [isSubmittingSurvey, setIsSubmittingSurvey] = useState(false);

  // アコーディオン展開制御
  const [showItems, setShowItems] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const calendarContainerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);

  // 本番用Calendly URL（120分オーダー枠 & 15分お受け取り枠） & 公式LINE URL
  const calendlyOrderUrl = 'https://calendly.com/contact-olvo-suit/order';
  const calendlyFittingUrl = 'https://calendly.com/contact-olvo-suit/fitting';
  const lineOfficialUrl = 'https://lin.ee/vasn6oU';

  // ★既存のGAS URLがある場合は '' の中に貼り付けてください
  const gasUrl = '';

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('step') === 'survey') {
      setStep('survey');
    }
    if (params.get('type') === 'fitting') {
      setBookingType('fitting');
    }
    const savedName = localStorage.getItem('olvo_temp_name');
    const savedPhone = localStorage.getItem('olvo_temp_phone');
    if (savedName) setUserName(savedName);
    if (savedPhone) setUserPhone(savedPhone);

    if (!document.getElementById('calendly-widget-script')) {
      const script = document.createElement('script');
      script.id = 'calendly-widget-script';
      script.src = 'https://assets.calendly.com/assets/external/widget.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  // Calendlyの予約完了イベントを監視（コースに応じて次の画面を自動分岐）
  useEffect(() => {
    const handleCalendlyMessage = (e: MessageEvent) => {
      if (e.data && e.data.event === 'calendly.event_scheduled') {
        if (bookingType === 'fitting') {
          // お受け取り（15分）の場合は事前ヒアリングをスキップして完了画面へ
          setStep('completed');
        } else {
          // オーダー（120分）の場合は任意の事前ヒアリング画面へ
          setStep('survey');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('message', handleCalendlyMessage);
    return () => window.removeEventListener('message', handleCalendlyMessage);
  }, [bookingType]);

  // 'calendar' ステップに切り替わったら枠内にCalendlyを描画
  useEffect(() => {
    if (step === 'calendar' && calendarContainerRef.current) {
      calendarContainerRef.current.innerHTML = '';
      const targetBaseUrl = bookingType === 'fitting' ? calendlyFittingUrl : calendlyOrderUrl;
      const embedUrl = `${targetBaseUrl}?hide_landing_page_details=1&hide_gdpr_banner=1&background_color=151c2c&text_color=f1f5f9&primary_color=d4a862`;

      const initWidget = () => {
        if (window.Calendly && calendarContainerRef.current) {
          window.Calendly.initInlineWidget({
            url: embedUrl,
            parentElement: calendarContainerRef.current,
            prefill: {
              name: userName.trim(),
              customAnswers: {
                a1: userPhone.trim(),
              },
            },
          });
        } else {
          setTimeout(initWidget, 150);
        }
      };
      initWidget();
    }
  }, [step, bookingType, userName, userPhone]);

  const purposes = [
    'オーダーをご希望',
    'お打合せを経て、良いものがあればオーダーしたい',
    'リピートオーダーをご希望',
    '完成品のお受け取り・フィッティング',
    '制作後のリメイク',
  ];

  const mensItems = ['スーツ', 'ジャケット', 'コート', 'タキシード', 'その他'];
  const ladiesItems = ['スーツ', 'ジャケット', 'コート', 'その他'];
  const sizes = ['5〜7号', '9〜11号', '13号〜', 'わからない'];
  const scenes = [
    'ビジネス（日常）',
    '大切な商談・プレゼン',
    '結婚式・パーティ',
    'カジュアル・私服',
  ];

  const scrollToRef = (ref: React.RefObject<HTMLDivElement>) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  // 【フェーズ1】お名前とお電話番号を保存してインラインカレンダーを表示
  const handleShowCalendar = () => {
    const trimmedName = userName.trim();
    const trimmedPhone = userPhone.trim();
    if (!trimmedName) {
      alert('お名前を入力してください。');
      return;
    }
    if (!trimmedPhone) {
      alert('お電話番号を入力してください。');
      return;
    }
    localStorage.setItem('olvo_temp_name', trimmedName);
    localStorage.setItem('olvo_temp_phone', trimmedPhone);
    setStep('calendar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 【フェーズ2】アンケート操作ハンドラー
  const handlePurposeSelect = (p: string) => {
    setPurpose(p);
    if (!showItems) {
      setShowItems(true);
      scrollToRef(itemsRef);
    }
  };

  const handleItemToggle = (key: string) => {
    setItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    );
    if (!showSizes) {
      setShowSizes(true);
      scrollToRef(sizesRef);
    }
  };

  useEffect(() => {
    if (topSize && bottomSize && !showDetails) {
      setShowDetails(true);
      scrollToRef(detailsRef);
    }
  }, [topSize, bottomSize, showDetails]);

  const handleSceneToggle = (s: string) => {
    setScene((prev) =>
      prev.includes(s) ? prev.filter((i) => i !== s) : [...prev, s]
    );
  };

  // 【フェーズ2】詳細ヒアリングの送信
  const handleSurveySubmit = async () => {
    setIsSubmittingSurvey(true);

    if (gasUrl) {
      const payload = {
        userName: userName.trim() || '予約済み顧客',
        userPhone: userPhone.trim() || '',
        purpose,
        items: items.join(', '),
        topSize,
        bottomSize,
        scene: scene.join(', '),
        dateStr,
        requests,
        timestamp: new Date().toISOString(),
      };
      try {
        await fetch(gasUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (e) {
        console.error('送信エラー:', e);
      }
    }

    setTimeout(() => {
      setIsSubmittingSurvey(false);
      setStep('completed');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 600);
  };

  const isFormReady = userName.trim().length > 0 && userPhone.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#0c111d] text-slate-100 font-sans antialiased pb-24">
      {/* ヘッダー */}
      <header className="bg-[#111827]/95 backdrop-blur border-b border-slate-800 sticky top-0 z-40 px-4 py-3.5 shadow-md">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-[#9e7b47] text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-base shadow-inner">
              O
            </div>
            <div>
              <h1 className="font-bold text-base tracking-wider text-white">紳士服オルボ</h1>
              <p className="text-[11px] text-slate-400 -mt-0.5">
                {step === 'survey' ? '事前ヒアリング（任意）' : 'ご来店予約'}
              </p>
            </div>
          </div>

          {step === 'calendar' && (
            <button
              type="button"
              onClick={() => setStep('entry')}
              className="text-xs text-slate-300 hover:text-white flex items-center space-x-1 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>入力へ戻る</span>
            </button>
          )}
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-5 space-y-5">
        {/* ====================================================
            フェーズ1-A：メニュー選択（120分 / 15分）＋お名前・お電話番号
           ==================================================== */}
        {step === 'entry' && (
          <>
            {/* お電話案内（フリーダイヤル） */}
            <section className="bg-[#151c2c] rounded-2xl border border-slate-800 p-4 shadow-lg">
              <div className="flex items-center space-x-2 text-[#d4a862] mb-1.5">
                <Phone className="w-4 h-4" />
                <h2 className="font-bold text-sm tracking-wide">お電話でのご予約・ご相談</h2>
              </div>
              <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                お急ぎの場合や、スタッフに直接相談しながらご予約されたい方は、下記のフリーダイヤルをタップしてお電話ください。
              </p>
              <a
                href="tel:0120-47-1231"
                className="w-full bg-[#1e273b] hover:bg-[#27334d] active:scale-[0.99] text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-2.5 transition-all border border-slate-700 shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#d4a862]" />
                <span className="text-lg tracking-widest">0120-47-1231</span>
              </a>
            </section>

            {/* WEB予約（2分岐選択 ＋ お名前・お電話番号入力） */}
            <section className="bg-[#151c2c] rounded-2xl border border-slate-700 p-5 shadow-xl border-t-4 border-t-[#9e7b47] space-y-5">
              <div>
                <div className="flex items-center space-x-2 mb-1.5">
                  <Calendar className="w-5 h-5 text-[#d4a862]" />
                  <h2 className="font-bold text-base tracking-wide text-white">WEBからのご来店予約</h2>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  ご希望のご来店内容をお選びのうえ、お名前と当日ご連絡のつくお電話番号をご入力ください。
                </p>
              </div>

              {/* 1. ご来店メニューの2択 */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-200">
                  1. ご来店の目的をお選びください <span className="text-[#d4a862]">*</span>
                </label>

                <div className="grid grid-cols-1 gap-2.5">
                  {/* コースA：新規オーダー・ご相談（120分） */}
                  <button
                    type="button"
                    onClick={() => setBookingType('order')}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                      bookingType === 'order'
                        ? 'bg-[#9e7b47]/20 border-[#d4a862] shadow-md'
                        : 'bg-[#1a2234] border-slate-700/80 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg mt-0.5 ${bookingType === 'order' ? 'bg-[#9e7b47] text-white' : 'bg-slate-800 text-slate-400'}`}>
                        <Scissors className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-white">オーダーのご相談・お仕立て</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#d4a862] border border-[#9e7b47]/40">
                            約120分
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">
                          新規オーダー・生地選び・採寸・お打ち合わせ
                        </p>
                      </div>
                    </div>
                    {bookingType === 'order' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#d4a862] shrink-0 ml-2" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-600 shrink-0 ml-2" />
                    )}
                  </button>

                  {/* コースB：完成品のお受け取り・フィッティング（15分） */}
                  <button
                    type="button"
                    onClick={() => setBookingType('fitting')}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                      bookingType === 'fitting'
                        ? 'bg-[#9e7b47]/20 border-[#d4a862] shadow-md'
                        : 'bg-[#1a2234] border-slate-700/80 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg mt-0.5 ${bookingType === 'fitting' ? 'bg-[#9e7b47] text-white' : 'bg-slate-800 text-slate-400'}`}>
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-white">完成品のお受け取り・フィッティング</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#d4a862] border border-[#9e7b47]/40">
                            約15分
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300 mt-1">
                          仕上がり商品のご試着・最終確認・お渡し
                        </p>
                      </div>
                    </div>
                    {bookingType === 'fitting' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#d4a862] shrink-0 ml-2" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border border-slate-600 shrink-0 ml-2" />
                    )}
                  </button>
                </div>
              </div>

              {/* 2. お客様情報の入力 */}
              <div className="space-y-4 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1.5">
                    2. お名前（フルネーム） <span className="text-[#d4a862]">*</span>
                  </label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="例：オルボ 太郎"
                    className="w-full bg-[#1a2234] border border-slate-600 rounded-xl p-3.5 text-sm text-white placeholder-slate-400 focus:border-[#d4a862] focus:bg-[#202a40] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-200 mb-1.5">
                    3. お電話番号 <span className="text-[#d4a862]">*</span>
