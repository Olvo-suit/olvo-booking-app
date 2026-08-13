import React, { useState } from 'react';
import { 
  Calendar, User, Check, ChevronRight, ChevronLeft, 
  Sparkles, Clock, Ruler, ShoppingBag, ArrowRight, FileText
} from 'lucide-react';

// ==========================================
// 設定項目
// ==========================================
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwz6pumfNGsCr6zInbLV_t71DYWhjtgVFimhYu6eevPU60WYsGenNnXIrnnNxVQi0OnPg/exec";

const CALENDAR_URL_ORDER = "https://calendar.app.google/Yi5njdo7h2FSmfJN7";
const CALENDAR_URL_PICKUP = "https://calendar.app.google/f42fjDj1EtqNAL4D9";

export default function App() {
  const [step, setStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // フォームの状態
  const [purpose, setPurpose] = useState<string>('');
  const [customerNo, setCustomerNo] = useState<string>('');
  const [unknownNo, setUnknownNo] = useState<boolean>(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [womenUpperSize, setWomenUpperSize] = useState<string>('');
  const [womenLowerSize, setWomenLowerSize] = useState<string>('');
  const [selectedScenes, setSelectedScenes] = useState<string[]>([]);
  const [wearDate, setWearDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [name, setName] = useState<string>('');

  // 判定ロジック
  const isPickupOrRemake = purpose === '完成品のお受け取り・フィッティング' || purpose === '制作後のリメイク';
  const isRepeat = purpose === 'リピートオーダーをご希望';
  const hasWomenItem = selectedItems.some(i => i.startsWith('【レディース】')) || selectedItems.includes('その他・相談して決めたい');

  // アイテム選択のトグル
  const toggleItem = (item: string) => {
    setSelectedItems(prev => 
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  // シーン選択のトグル
  const toggleScene = (scene: string) => {
    setSelectedScenes(prev => 
      prev.includes(scene) ? prev.filter(s => s !== scene) : [...prev, scene]
    );
  };

  // 次へ進む処理
  const handleNext = () => {
    if (step === 1) {
      if (isPickupOrRemake) {
        setStep(8); // 受け取り・リメイクは直接名前入力＆カレンダーへ
      } else if (isRepeat) {
        setStep(2); // リピーター番号へ
      } else {
        setStep(3); // アイテム選択へ
      }
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      if (hasWomenItem) {
        setStep(4); // レディースサイズへ
      } else {
        setStep(5); // シーン選択へジャンプ
      }
    } else if (step === 4) {
      setStep(5);
    } else if (step === 5) {
      setStep(6);
    } else if (step === 6) {
      setStep(7);
    } else if (step === 7) {
      setStep(8);
    }
  };

  // 戻る処理
  const handleBack = () => {
    if (step === 8) {
      if (isPickupOrRemake) setStep(1);
      else setStep(7);
    } else if (step === 7) {
      setStep(6);
    } else if (step === 6) {
      setStep(5);
    } else if (step === 5) {
      if (hasWomenItem) setStep(4);
      else setStep(3);
    } else if (step === 4) {
      setStep(3);
    } else if (step === 3) {
      if (isRepeat) setStep(2);
      else setStep(1);
    } else if (step === 2) {
      setStep(1);
    }
  };

  // 送信およびカレンダー遷移
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);

    const payload = {
      name,
      purpose,
      customerNo: unknownNo ? '番号不明' : customerNo,
      items: selectedItems,
      womenUpperSize,
      womenLowerSize,
      scenes: selectedScenes,
      wearDate,
      notes
    };

    try {
      // GASへデータ送信 (no-corsモードで背景送信)
      await fetch(GAS_WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (err) {
      console.error("送信エラー:", err);
    }

    // 適切なカレンダーURLにリダイレクト
    const targetCalendarUrl = isPickupOrRemake ? CALENDAR_URL_PICKUP : CALENDAR_URL_ORDER;
    window.location.href = targetCalendarUrl;
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between p-4 md:p-6 font-sans">
      {/* ヘッダー */}
      <header className="max-w-xl mx-auto w-full flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
            O
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">紳士服オルボ</h1>
            <p className="text-xs text-slate-400">ご来店予約・事前ヒアリング</p>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-xl mx-auto w-full my-auto py-6">
        <div className="bg-slate-800/80 backdrop-blur border border-slate-700/60 rounded-2xl p-5 md:p-8 shadow-xl">
          
          {/* STEP 1: 目的選択 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-400">必須</span>
                <h2 className="text-xl font-bold mt-2">目的に合わせてお時間をセットいたします</h2>
                <p className="text-sm text-slate-400 mt-1">ご該当する項目をお選びください。</p>
              </div>
              <div className="space-y-3">
                {[
                  'オーダーをご希望',
                  'お打合せを経て、良いものがあればオーダーしたい',
                  'リピートオーダーをご希望',
                  '完成品のお受け取り・フィッティング',
                  '制作後のリメイク'
                ].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => { setPurpose(item); }}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                      purpose === item 
                        ? 'border-amber-500 bg-amber-500/10 text-amber-200' 
                        : 'border-slate-700 hover:border-slate-600 bg-slate-800/50 text-slate-200'
                    }`}
                  >
                    <span className="font-medium text-sm md:text-base">{item}</span>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${purpose === item ? 'border-amber-500 bg-amber-500' : 'border-slate-600'}`}>
                      {purpose === item && <Check className="w-3 h-3 text-slate-900" />}
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!purpose}
                onClick={handleNext}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-amber-500 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-amber-500/10"
              >
                <span>次へ進む</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* STEP 2: リピーター番号 */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-400">必須</span>
                <h2 className="text-xl font-bold mt-2">お客さま番号をお教えください</h2>
                <p className="text-sm text-slate-400 mt-1">ポイントカードに記載の「下5桁」をご入力ください。</p>
              </div>
              <div className="space-y-4">
                <input
                  type="text"
                  disabled={unknownNo}
                  placeholder="例：12345"
                  value={customerNo}
                  onChange={(e) => setCustomerNo(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 disabled:opacity-30"
                />
                <label className="flex items-center space-x-3 cursor-pointer p-2">
                  <input
                    type="checkbox"
                    checked={unknownNo}
                    onChange={(e) => setUnknownNo(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-700 text-amber-500 focus:ring-0 bg-slate-900"
                  />
                  <span className="text-sm text-slate-300">番号が分からない</span>
                </label>
              </div>
              <div className="flex space-x-3">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button
                  type="button"
                  disabled={!unknownNo && !customerNo.trim()}
                  onClick={handleNext}
                  className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: 希望アイテム選択 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-400">必須（複数選択可）</span>
                <h2 className="text-xl font-bold mt-2">ご希望のアイテムをお選びください</h2>
              </div>
              
              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">メンズ</p>
                  {['スーツ', 'ジャケット', 'コート', 'タキシード', 'その他'].map(item => {
                    const fullItem = `【メンズ】${item}`;
                    const isSelected = selectedItems.includes(fullItem);
                    return (
                      <button
                        key={fullItem}
                        type="button"
                        onClick={() => toggleItem(fullItem)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between text-sm transition-all ${
                          isSelected ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700/60 bg-slate-900/40 text-slate-300'
                        }`}
                      >
                        <span>{item}</span>
                        {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">レディース</p>
                  {['スーツ', 'ジャケット', 'コート', 'その他'].map(item => {
                    const fullItem = `【レディース】${item}`;
                    const isSelected = selectedItems.includes(fullItem);
                    return (
                      <button
                        key={fullItem}
                        type="button"
                        onClick={() => toggleItem(fullItem)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between text-sm transition-all ${
                          isSelected ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700/60 bg-slate-900/40 text-slate-300'
                        }`}
                      >
                        <span>{item}</span>
                        {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => toggleItem('その他・相談して決めたい')}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between text-sm transition-all ${
                      selectedItems.includes('その他・相談して決めたい') ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700/60 bg-slate-900/40 text-slate-300'
                    }`}
                  >
                    <span>その他・相談して決めたい</span>
                    {selectedItems.includes('その他・相談して決めたい') && <Check className="w-4 h-4 text-amber-400" />}
                  </button>
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button
                  type="button"
                  disabled={selectedItems.length === 0}
                  onClick={handleNext}
                  className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: レディースサイズ質問 */}
          {step === 4 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-400">必須</span>
                <h2 className="text-xl font-bold mt-2">普段お召しのサイズ（号数）の目安</h2>
                <p className="text-sm text-slate-400 mt-1">上衣・下衣それぞれお選びください。</p>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-slate-300 mb-2">【上衣サイズ】</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['5〜7号', '9〜11号', '13号〜', 'わからない'].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setWomenUpperSize(size)}
                        className={`p-3 rounded-xl border text-sm ${womenUpperSize === size ? 'border-amber-500 bg-amber-500/20 text-amber-300' : 'border-slate-700 bg-slate-900/50 text-slate-300'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-300 mb-2">【下衣サイズ】</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['5〜7号', '9〜11号', '13号〜', 'わからない'].map(size => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setWomenLowerSize(size)}
                        className={`p-3 rounded-xl border text-sm ${womenLowerSize === size ? 'border-amber-500 bg-amber-500/20 text-amber-300' : 'border-slate-700 bg-slate-900/50 text-slate-300'}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button
                  type="button"
                  disabled={!womenUpperSize || !womenLowerSize}
                  onClick={handleNext}
                  className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2"
                >
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: 着用シーン */}
          {step === 5 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-700 text-slate-300">任意（複数選択可）</span>
                <h2 className="text-xl font-bold mt-2">主にどのようなシーンでご着用予定ですか？</h2>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {[
                  'ビジネス（日常）',
                  '大切な商談・プレゼン',
                  '結婚式・パーティ',
                  'カジュアル・私服'
                ].map(scene => {
                  const isSelected = selectedScenes.includes(scene);
                  return (
                    <button
                      key={scene}
                      type="button"
                      onClick={() => toggleScene(scene)}
                      className={`p-4 rounded-xl border flex items-center justify-between text-left ${
                        isSelected ? 'border-amber-500 bg-amber-500/10 text-amber-200' : 'border-slate-700 bg-slate-900/50 text-slate-300'
                      }`}
                    >
                      <span>{scene}</span>
                      {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex space-x-3">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button type="button" onClick={handleNext} className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2">
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: ご着用日 */}
          {step === 6 && (
            <div className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-700 text-slate-300">任意</span>
                <h2 className="text-xl font-bold mt-2">ご着用のご予定日はございますか？</h2>
                <p className="text-sm text-slate-400 mt-1">「〇月頃」「〇月〇日の結婚式」などお気軽にご記入ください。</p>
              </div>

              <input
                type="text"
                placeholder="例：10月中旬までに欲しい、11月25日の結婚式"
                value={wearDate}
                onChange={(e) => setWearDate(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />

              <div className="flex space-x-3">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button type="button" onClick={handleNext} className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2">
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: 自由記述 */}
       {step === 7 && (
         <div className="space-y-6">
           <div>
             <span className="text-xs font-semibold px-2.5 py-1 rounded bg-slate-700 text-slate-300">任意</span>
             <h2 className="text-xl font-bold mt-2">ご要望やこだわりのイメージ</h2>

             {/* 変更箇所ここから：注意書きを目立たせるデザインに */}
             <div className="mt-3 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
               <p className="text-sm font-bold text-amber-300">💡 30分単位でのご予約について</p>
               <p className="text-xs text-slate-300 mt-1">
                 システムの都合上、次のカレンダー画面では「2時間刻み（10:00, 12:00…）」で表示されます。
                 「14:30〜」など間の時間をご希望の場合は、一番近い時間枠でご予約いただき、こちらの欄に<strong className="text-amber-300">「〇時〇分開始希望」</strong>とご記入ください。
               </p>
             </div>

             <p className="text-sm text-slate-400 mt-3">その他、気になっている点やご質問があればご自由にご記入ください。</p>
             {/* 変更箇所ここまで */}
           </div>

           <textarea
             rows={4}
             placeholder="例：14:30開始希望です。細身のシルエットにしたい、予算〇〇万円程度で検討中"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
              />

              <div className="flex space-x-3">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button type="button" onClick={handleNext} className="w-2/3 py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2">
                  <span>次へ進む</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: お名前入力＆最終決定 */}
          {step === 8 && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded bg-amber-500/20 text-amber-400">最終ステップ</span>
                <h2 className="text-xl font-bold mt-2">お名前を入力して日時選択へ</h2>
                <p className="text-sm text-slate-400 mt-1">ご予約データ確認のため、お名前をお教えください。</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2">お名前（フルネーム） <span className="text-amber-400">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="例：オルボ 太郎"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-900/80 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/50 space-y-2">
                <div className="flex items-center space-x-2 text-xs text-amber-400 font-bold">
                  <Clock className="w-4 h-4" />
                  <span>この後の手順</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  下のボタンを押すと、ヒアリング内容が保存され、<strong>Googleカレンダーの空き時間選択画面</strong>へ移動します。ご希望のご来店日時を選択してご予約を完了してください。
                </p>
              </div>

              <div className="flex space-x-3">
                <button type="button" onClick={handleBack} className="w-1/3 py-4 border border-slate-700 rounded-xl text-slate-300 font-medium">戻る</button>
                <button
                  type="submit"
                  disabled={!name.trim() || isSubmitting}
                  className="w-2/3 py-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all shadow-lg shadow-emerald-500/20"
                >
                  {isSubmitting ? (
                    <span>送信中...</span>
                  ) : (
                    <>
                      <span>カレンダーで日時を選ぶ</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

        </div>
      </main>

      {/* フッター */}
      <footer className="max-w-xl mx-auto w-full text-center py-4 border-t border-slate-800 text-xs text-slate-500">
        © {new Date().getFullYear()} 紳士服オルボ. All Rights Reserved.
      </footer>
    </div>
  );
}
