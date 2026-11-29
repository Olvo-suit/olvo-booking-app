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
            {/* お電話案内 */}
            <section className="bg-[#151c2c] rounded-2xl border border-slate-800 p-4 shadow-lg">
              <div className="flex items-center space-x-2 text-[#d4a862] mb-1.5">
                <Phone className="w-4 h-4" />
                <h2 className="font-bold text-sm tracking-wide">お電話でのご予約・ご相談</h2>
              </div>
              <p className="text-xs text-slate-300 mb-3 leading-relaxed">
                お急ぎの場合や、スタッフに直接相談しながらご予約されたい方は、下記の番号をタップしてお電話ください。
              </p>
              <a
                href="tel:06-6385-1231"
                className="w-full bg-[#1e273b] hover:bg-[#27334d] active:scale-[0.99] text-white font-bold py-3 rounded-xl flex items-center justify-center space-x-2.5 transition-all border border-slate-700 shadow-sm"
              >
                <Phone className="w-4 h-4 text-[#d4a862]" />
                <span className="text-lg tracking-widest">06-6385-1231</span>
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
                  </label>
                  <input
                    type="tel"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    placeholder="例：090-1234-5678"
                    className="w-full bg-[#1a2234] border border-slate-600 rounded-xl p-3.5 text-sm text-white placeholder-slate-400 focus:border-[#d4a862] focus:bg-[#202a40] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleShowCalendar}
                disabled={!isFormReady}
                className={`w-full font-bold py-4 rounded-xl flex items-center justify-center transition-all text-base ${
                  isFormReady
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/60'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>空き日時を選択する</span>
                <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            </section>
          </>
        )}

        {/* ====================================================
            フェーズ1-B：サイト内埋め込みカレンダー（120分 or 15分）
           ==================================================== */}
        {step === 'calendar' && (
          <section className="bg-[#151c2c] rounded-2xl border border-slate-700 overflow-hidden shadow-xl border-t-4 border-t-[#9e7b47] animate-fade-in-up">
            <div className="p-4 border-b border-slate-800 bg-[#1a2234]/60">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#d4a862]">
                  {userName} 様のご来店日時選択
                </p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-600">
                  {bookingType === 'fitting' ? 'お受け取り（約15分枠）' : 'オーダー（約120分枠）'}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                ご希望の日付・時間を選択し、確認メール送付先のメールアドレスをご入力のうえ確定してください。
              </p>
            </div>

            <div
              ref={calendarContainerRef}
              className="w-full"
              style={{ minWidth: '300px', height: '660px' }}
            />
          </section>
        )}

        {/* ====================================================
            フェーズ2：予約完了直後の詳細ヒアリング画面（オーダー時のみ・任意）
           ==================================================== */}
        {step === 'survey' && (
          <div className="space-y-5 animate-fade-in-up">
            <section className="bg-gradient-to-b from-[#132524] to-[#131b26] border border-emerald-600/40 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-emerald-400">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <h2 className="font-bold text-base text-white">日時のご予約が確定いたしました</h2>
                </div>
                <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 shrink-0">
                  予約完了
                </span>
              </div>

              <div className="text-xs text-slate-200 leading-relaxed space-y-2 pt-1">
                <p>
                  {userName ? `${userName}様、` : ''}この度はご予約いただき誠にありがとうございます。確認メールをお送りいたしましたのでご確認ください。
                </p>
                <div className="bg-[#0d131c]/80 border border-slate-700/70 rounded-xl p-3.5 text-slate-300 space-y-1.5">
                  <p className="font-bold text-[#d4a862] flex items-center space-x-1.5">
                    <span>【任意】事前ヒアリングについて</span>
                  </p>
                  <p className="leading-relaxed">
                    下記のご質問は<span className="text-white font-semibold underline decoration-[#d4a862]/60 underline-offset-4">すべて任意</span>です。当日店頭にてじっくりお伺いいたしますので、事前のご回答は不要でございます。もしよろしければ、お時間のある際にご協力いただけますと幸いです（所要時間：約1分）。
                  </p>
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('completed');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#1a2436]/90 hover:bg-[#223047] border border-slate-600/80 text-xs text-slate-200 font-medium flex items-center justify-center space-x-1.5 transition-colors"
                >
                  <span>回答せずに完了画面（公式LINE案内）へ進む</span>
                  <ChevronRight className="w-4 h-4 text-[#d4a862]" />
                </button>
              </div>
            </section>

            {/* 1. ご来店の目的 */}
            <section className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg">
              <div className="mb-3">
                <span className="inline-block bg-slate-800 text-[#d4a862] border border-[#9e7b47]/50 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                  任意 1 / 3
                </span>
                <h3 className="font-bold text-base text-white">本日のご来店目的をお選びください</h3>
              </div>
              <div className="space-y-2.5 mt-3">
                {purposes.map((p) => {
                  const isSelected = purpose === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePurposeSelect(p)}
                      className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all flex justify-between items-center ${
                        isSelected
                          ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium'
                          : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      <span className="pr-3">{p}</span>
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-[#d4a862] shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border border-slate-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 2. ご希望のアイテム */}
            {showItems && (
              <section
                ref={itemsRef}
                className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
              >
                <div className="mb-4">
                  <span className="inline-block bg-slate-800 text-[#d4a862] border border-[#9e7b47]/50 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                    任意 2 / 3（複数選択可）
                  </span>
                  <h3 className="font-bold text-base text-white">ご希望のアイテムをお選びください</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-[#d4a862] mb-2">メンズ</p>
                    <div className="grid grid-cols-2 gap-2">
                      {mensItems.map((item) => {
                        const key = `メンズ：${item}`;
                        const isSelected = items.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleItemToggle(key)}
                            className={`p-3 rounded-xl border text-xs text-left transition-all flex justify-between items-center ${
                              isSelected
                                ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium'
                                : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            <span>{item}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#d4a862]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#d4a862] mb-2">レディース</p>
                    <div className="grid grid-cols-2 gap-2">
                      {ladiesItems.map((item) => {
                        const key = `レディース：${item}`;
                        const isSelected = items.includes(key);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => handleItemToggle(key)}
                            className={`p-3 rounded-xl border text-xs text-left transition-all flex justify-between items-center ${
                              isSelected
                                ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium'
                                : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                            }`}
                          >
                            <span>{item}</span>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-[#d4a862]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 3. サイズの目安 */}
            {showSizes && (
              <section
                ref={sizesRef}
                className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
              >
                <div className="mb-4">
                  <span className="inline-block bg-slate-800 text-[#d4a862] border border-[#9e7b47]/50 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                    任意 3 / 3
                  </span>
                  <h3 className="font-bold text-base text-white">普段お召しのサイズ（号数）の目安</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-bold text-slate-300 mb-2">【上衣サイズ】</p>
                    <div className="grid grid-cols-2 gap-2">
                      {sizes.map((s) => (
                        <button
                          key={`top-${s}`}
                          type="button"
                          onClick={() => setTopSize(s)}
                          className={`p-3 rounded-xl border text-xs text-center transition-all ${
                            topSize === s
                              ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-bold'
                              : 'bg-[#1a2234] border-slate-700/80 text-slate-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-300 mb-2">【下衣サイズ】</p>
                    <div className="grid grid-cols-2 gap-2">
                      {sizes.map((s) => (
                        <button
                          key={`bottom-${s}`}
                          type="button"
                          onClick={() => setBottomSize(s)}
                          className={`p-3 rounded-xl border text-xs text-center transition-all ${
                            bottomSize === s
                              ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-bold'
                              : 'bg-[#1a2234] border-slate-700/80 text-slate-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 4. 任意項目まとめ＆送信ボタン */}
            {showDetails && (
              <section
                ref={detailsRef}
                className="bg-[#151c2c] rounded-2xl border border-slate-700 p-5 shadow-xl animate-fade-in-up space-y-5"
              >
                <div>
                  <span className="inline-block bg-slate-800 text-[#d4a862] border border-[#9e7b47]/50 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                    任意・補足メモ
                  </span>
                  <h3 className="font-bold text-base text-white">着用シーン・ご要望</h3>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-300">ご着用シーン（複数可）</p>
                  <div className="grid grid-cols-2 gap-2">
                    {scenes.map((s) => {
                      const isSelected = scene.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleSceneToggle(s)}
                          className={`p-3 rounded-xl border text-xs text-left transition-all flex justify-between items-center ${
                            isSelected
                              ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium'
                              : 'bg-[#1a2234] border-slate-700/80 text-slate-200'
                          }`}
                        >
                          <span>{s}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#d4a862]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-300">ご着用予定日</p>
                  <input
                    type="text"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    placeholder="例：10月中旬までに欲しい、11月25日の結婚式"
                    className="w-full bg-[#1a2234] border border-slate-600 rounded-xl p-3 text-sm text-white placeholder-slate-400 focus:border-[#d4a862] focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-300">ご要望やこだわりのイメージ</p>
                  <textarea
                    value={requests}
                    onChange={(e) => setRequests(e.target.value)}
                    placeholder="例：細身のシルエットにしたい、予算〇〇万円程度で検討中"
                    rows={3}
                    className="w-full bg-[#1a2234] border border-slate-600 rounded-xl p-3 text-sm text-white placeholder-slate-400 focus:border-[#d4a862] focus:outline-none resize-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSurveySubmit}
                  disabled={isSubmittingSurvey}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all text-base"
                >
                  {isSubmittingSurvey ? '送信しています...' : '事前ヒアリングを送信する'}
                </button>
              </section>
            )}
          </div>
        )}

        {/* ====================================================
            フェーズ3：完了画面 ＋ 公式LINE誘導
           ==================================================== */}
        {step === 'completed' && (
          <div className="space-y-5 animate-fade-in-up">
            <section className="bg-[#151c2c] rounded-2xl border border-slate-700 p-7 text-center shadow-xl space-y-3">
              <div className="inline-flex p-3 bg-[#9e7b47]/20 text-[#d4a862] rounded-full">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-lg font-bold text-white">ご予約のお手続きが完了いたしました</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                スタッフ一同、{userName ? `${userName}様の` : ''}ご来店を心より楽しみにお待ちしております。
              </p>
            </section>

            {/* 公式LINE友だち追加カード */}
            <section className="bg-[#151c2c] rounded-2xl border border-emerald-700/50 p-6 shadow-xl space-y-4">
              <div className="flex items-center space-x-2 text-[#06C755]">
                <MessageCircle className="w-5 h-5" />
                <h3 className="font-bold text-sm text-white">当日のご連絡・仕上がり案内は公式LINEが便利です</h3>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                道に迷われた際のご連絡や、完成後のフィッティング日程のご相談など、LINEのトーク画面からお気軽にやり取りいただけます。
              </p>
              <a
                href={lineOfficialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full bg-[#06C755] hover:bg-[#05b34c] active:scale-[0.99] text-white font-bold py-4 rounded-xl flex items-center justify-center space-x-2 shadow-lg transition-all text-sm"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>公式LINEを友だち追加する</span>
              </a>
            </section>
          </div>
        )}
      </main>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
