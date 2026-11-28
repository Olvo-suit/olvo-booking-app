import React, { useState, useEffect, useRef } from 'react';
import { Phone, Calendar, ChevronDown, ChevronRight, CheckCircle2, Clock } from 'lucide-react';

export default function App() {
  // 回答データの状態管理
  const [purpose, setPurpose] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [topSize, setTopSize] = useState('');
  const [bottomSize, setBottomSize] = useState('');
  const [scene, setScene] = useState<string[]>([]);
  const [dateStr, setDateStr] = useState('');
  const [requests, setRequests] = useState('');
  const [userName, setUserName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 各セクションの表示制御（ホワッと展開）
  const [showItems, setShowItems] = useState(false);
  const [showSizes, setShowSizes] = useState(false);
  const [showScene, setShowScene] = useState(false);
  const [showDate, setShowDate] = useState(false);
  const [showRequests, setShowRequests] = useState(false);
  const [showName, setShowName] = useState(false);

  // スムーズスクロール用の参照
  const itemsRef = useRef<HTMLDivElement>(null);
  const sizesRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const requestsRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);

  // 選択肢データ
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

  // 本番用Calendly URL
  const calendlyBaseUrl = 'https://calendly.com/contact-olvo-suit/order';

  // ★既存のコードにGoogle Apps ScriptのURLがある場合は、下の '' の中に貼り付けてください
  const gasUrl = '';

  // 次の質問へ滑らかにスクロールする関数
  const scrollToRef = (ref: React.RefObject<HTMLDivElement>) => {
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
  };

  // 1. 目的の選択
  const handlePurposeSelect = (p: string) => {
    setPurpose(p);
    if (!showItems) {
      setShowItems(true);
      scrollToRef(itemsRef);
    }
  };

  // 2. アイテムの選択（複数可・初回選択時のみ次へスクロール）
  const handleItemToggle = (key: string) => {
    setItems((prev) =>
      prev.includes(key) ? prev.filter((i) => i !== key) : [...prev, key]
    );
    if (!showSizes) {
      setShowSizes(true);
      scrollToRef(sizesRef);
    }
  };

  // 3. 上衣・下衣サイズの選択監視（両方選ばれたら自動で次を表示）
  useEffect(() => {
    if (topSize && bottomSize && !showScene) {
      setShowScene(true);
      scrollToRef(sceneRef);
    }
  }, [topSize, bottomSize, showScene]);

  // 4. シーンの選択（複数可）
  const handleSceneToggle = (s: string) => {
    setScene((prev) =>
      prev.includes(s) ? prev.filter((i) => i !== s) : [...prev, s]
    );
  };

  // 任意項目の「次へ進む」ハンドラー
  const handleSceneNext = () => {
    setShowDate(true);
    scrollToRef(dateRef);
  };

  const handleDateNext = () => {
    setShowRequests(true);
    scrollToRef(requestsRef);
  };

  const handleRequestsNext = () => {
    setShowName(true);
    scrollToRef(nameRef);
  };

  // 最終送信＆Calendlyへ遷移
  const handleSubmit = async () => {
    const trimmedName = userName.trim();
    if (!trimmedName) {
      alert('お名前を入力してください。');
      return;
    }

    setIsSubmitting(true);

    // GAS URLが設定されている場合はスプレッドシートへ保存
    if (gasUrl) {
      const payload = {
        purpose,
        items: items.join(', '),
        topSize,
        bottomSize,
        scene: scene.join(', '),
        dateStr,
        requests,
        userName: trimmedName,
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
        console.error('保存エラー:', e);
      }
    }

    // お名前を引き継いでCalendlyの予約画面へ移動
    const redirectUrl = `${calendlyBaseUrl}?name=${encodeURIComponent(trimmedName)}`;
    window.location.href = redirectUrl;
  };

  return (
    <div className="min-h-screen bg-[#0c111d] text-slate-100 font-sans antialiased pb-24">
      {/* ヘッダー */}
      <header className="bg-[#111827]/95 backdrop-blur border-b border-slate-800 sticky top-0 z-40 px-4 py-3.5 shadow-md">
        <div className="max-w-xl mx-auto flex items-center space-x-3">
          <div className="bg-[#9e7b47] text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold text-base shadow-inner">
            O
          </div>
          <div>
            <h1 className="font-bold text-base tracking-wider text-white">紳士服オルボ</h1>
            <p className="text-[11px] text-slate-400 -mt-0.5">ご来店予約・事前ヒアリング</p>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        {/* お電話でのご予約案内 */}
        <section className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg">
          <div className="flex items-center space-x-2 text-[#d4a862] mb-2">
            <Phone className="w-4 h-4" />
            <h2 className="font-bold text-sm tracking-wide">お電話でのご予約・ご相談</h2>
          </div>
          <p className="text-xs text-slate-300 mb-3.5 leading-relaxed">
            お急ぎの場合や、スタッフに直接相談しながらご予約されたい方は、下記の番号をタップしてお電話ください。
          </p>
          <a
            href="tel:06-6385-1231"
            className="w-full bg-[#1e273b] hover:bg-[#27334d] active:scale-[0.99] text-white font-bold py-3.5 rounded-xl flex items-center justify-center space-x-2.5 transition-all border border-slate-700 shadow-sm"
          >
            <Phone className="w-4 h-4 text-[#d4a862]" />
            <span className="text-lg tracking-widest">06-6385-1231</span>
          </a>
        </section>

        {/* WEB予約セクション見出し */}
        <div className="pt-2 px-1">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-2.5">
            <Calendar className="w-5 h-5 text-[#d4a862]" />
            <h2 className="font-bold text-base tracking-wide">WEBからのご来店予約</h2>
          </div>
          <p className="text-xs text-slate-400 mt-2 leading-relaxed">
            項目を選択すると次の質問が表示されます。回答後、ご希望の日時をお選びいただけます。
          </p>
        </div>

        {/* 1. ご来店の目的 */}
        <section className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg">
          <div className="mb-3">
            <span className="inline-block bg-[#9e7b47] text-white text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
              必須
            </span>
            <h3 className="font-bold text-base text-white">目的に合わせてお時間をセットいたします</h3>
            <p className="text-xs text-slate-400 mt-1">ご該当する項目をお選びください。</p>
          </div>
          <div className="space-y-2.5 mt-4">
            {purposes.map((p) => {
              const isSelected = purpose === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => handlePurposeSelect(p)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all flex justify-between items-center ${
                    isSelected
                      ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium shadow-sm'
                      : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  <span className="pr-3 leading-snug">{p}</span>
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
              <span className="inline-block bg-[#9e7b47] text-white text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                必須（複数選択可）
              </span>
              <h3 className="font-bold text-base text-white">ご希望のアイテムをお選びください</h3>
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold text-[#d4a862] mb-2.5">メンズ</p>
                <div className="space-y-2">
                  {mensItems.map((item) => {
                    const key = `メンズ：${item}`;
                    const isSelected = items.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleItemToggle(key)}
                        className={`w-full p-3.5 rounded-xl border text-sm text-left transition-all flex justify-between items-center ${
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
                <p className="text-xs font-bold text-[#d4a862] mb-2.5">レディース</p>
                <div className="space-y-2">
                  {ladiesItems.map((item) => {
                    const key = `レディース：${item}`;
                    const isSelected = items.includes(key);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handleItemToggle(key)}
                        className={`w-full p-3.5 rounded-xl border text-sm text-left transition-all flex justify-between items-center ${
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

        {/* 3. 普段お召しのサイズ（号数）の目安 */}
        {showSizes && (
          <section
            ref={sizesRef}
            className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
          >
            <div className="mb-4">
              <span className="inline-block bg-[#9e7b47] text-white text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                必須
              </span>
              <h3 className="font-bold text-base text-white">普段お召しのサイズ（号数）の目安</h3>
              <p className="text-xs text-slate-400 mt-1">上衣・下衣それぞれお選びください。</p>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-bold text-slate-300 mb-2">【上衣サイズ】</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {sizes.map((s) => (
                    <button
                      key={`top-${s}`}
                      type="button"
                      onClick={() => setTopSize(s)}
                      className={`p-3 rounded-xl border text-xs text-center transition-all ${
                        topSize === s
                          ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-bold'
                          : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-300 mb-2">【下衣サイズ】</p>
                <div className="grid grid-cols-2 gap-2.5">
                  {sizes.map((s) => (
                    <button
                      key={`bottom-${s}`}
                      type="button"
                      onClick={() => setBottomSize(s)}
                      className={`p-3 rounded-xl border text-xs text-center transition-all ${
                        bottomSize === s
                          ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-bold'
                          : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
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

        {/* 4. ご着用シーン */}
        {showScene && (
          <section
            ref={sceneRef}
            className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
          >
            <div className="mb-4">
              <span className="inline-block bg-slate-700 text-slate-200 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                任意（複数選択可）
              </span>
              <h3 className="font-bold text-base text-white">
                主にどのようなシーンでご着用予定ですか？
              </h3>
            </div>

            <div className="space-y-2.5">
              {scenes.map((s) => {
                const isSelected = scene.includes(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSceneToggle(s)}
                    className={`w-full text-left p-3.5 rounded-xl border text-sm transition-all flex justify-between items-center ${
                      isSelected
                        ? 'bg-[#9e7b47]/20 border-[#c99e5c] text-white font-medium'
                        : 'bg-[#1a2234] border-slate-700/80 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <span>{s}</span>
                    {isSelected && <CheckCircle2 className="w-5 h-5 text-[#d4a862]" />}
                  </button>
                );
              })}
            </div>

            {!showDate && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleSceneNext}
                  className="w-full bg-[#9e7b47] hover:bg-[#b08a52] text-white font-bold py-3.5 rounded-xl flex items-center justify-center transition-colors text-sm"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* 5. ご着用予定日 */}
        {showDate && (
          <section
            ref={dateRef}
            className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
          >
            <div className="mb-3">
              <span className="inline-block bg-slate-700 text-slate-200 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                任意
              </span>
              <h3 className="font-bold text-base text-white">ご着用のご予定日はございますか？</h3>
              <p className="text-xs text-slate-400 mt-1">
                「〇月頃」「〇月〇日の結婚式」などお気軽にご記入ください。
              </p>
            </div>

            <input
              type="text"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              placeholder="例：10月中旬までに欲しい、11月25日の結婚式"
              className="w-full bg-[#0f1420] border border-slate-700 rounded-xl p-3.5 text-sm text-white placeholder-slate-500 focus:border-[#c99e5c] focus:outline-none"
            />

            {!showRequests && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleDateNext}
                  className="w-full bg-[#9e7b47] hover:bg-[#b08a52] text-white font-bold py-3.5 rounded-xl flex items-center justify-center transition-colors text-sm"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* 6. ご要望やこだわりのイメージ */}
        {showRequests && (
          <section
            ref={requestsRef}
            className="bg-[#151c2c] rounded-2xl border border-slate-800 p-5 shadow-lg animate-fade-in-up"
          >
            <div className="mb-3">
              <span className="inline-block bg-slate-700 text-slate-200 text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                任意
              </span>
              <h3 className="font-bold text-base text-white">ご要望やこだわりのイメージ</h3>
              <p className="text-xs text-slate-400 mt-1">
                その他、気になっている点やご質問があればご自由にご記入ください。
              </p>
            </div>

            <textarea
              value={requests}
              onChange={(e) => setRequests(e.target.value)}
              placeholder="例：細身のシルエットにしたい、予算〇〇万円程度で検討中"
              rows={4}
              className="w-full bg-[#0f1420] border border-slate-700 rounded-xl p-3.5 text-sm text-white placeholder-slate-500 focus:border-[#c99e5c] focus:outline-none resize-none"
            />

            {!showName && (
              <div className="mt-5">
                <button
                  type="button"
                  onClick={handleRequestsNext}
                  className="w-full bg-[#9e7b47] hover:bg-[#b08a52] text-white font-bold py-3.5 rounded-xl flex items-center justify-center transition-colors text-sm"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* 7. 最終ステップ：お名前入力＆カレンダーへ遷移 */}
        {showName && (
          <section
            ref={nameRef}
            className="bg-[#151c2c] rounded-2xl border border-slate-700 p-5 shadow-xl animate-fade-in-up border-t-4 border-t-[#9e7b47]"
          >
            <div className="mb-4">
              <span className="inline-block bg-[#9e7b47] text-white text-[10px] font-bold px-2.5 py-0.5 rounded mb-2">
                最終ステップ
              </span>
              <h3 className="font-bold text-base text-white">お名前を入力して日時選択へ</h3>
              <p className="text-xs text-slate-400 mt-1">
                ご予約データ確認のため、お名前をお教えください。
              </p>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-bold text-slate-300 mb-2">
                お名前（フルネーム） <span className="text-[#d4a862]">*</span>
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="例：オルボ 太郎"
                className="w-full bg-[#0f1420] border border-slate-700 rounded-xl p-3.5 text-sm text-white placeholder-slate-500 focus:border-[#c99e5c] focus:outline-none"
              />
            </div>

            <div className="bg-[#0f1420] rounded-xl p-4 mb-6 text-xs text-slate-300 leading-relaxed border border-slate-800">
              <p className="flex items-center text-white font-bold mb-1.5">
                <Clock className="w-4 h-4 mr-1.5 text-[#d4a862]" />
                この後の手順
              </p>
              下のボタンを押すと、ヒアリング内容が保存され、空き時間選択画面へ移動します。ご希望のご来店日時（30分単位でお選びいただけます）を選択してご予約を完了してください。
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!userName.trim() || isSubmitting}
              className={`w-full font-bold py-4 rounded-xl flex items-center justify-center transition-all text-base ${
                userName.trim() && !isSubmitting
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/60'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{isSubmitting ? '画面を移動しています...' : 'カレンダーで日時を選ぶ'}</span>
              {!isSubmitting && <ChevronDown className="w-5 h-5 ml-1.5 -rotate-90" />}
            </button>
          </section>
        )}
      </main>

      {/* ホワッと表示するアニメーション定義 */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}
