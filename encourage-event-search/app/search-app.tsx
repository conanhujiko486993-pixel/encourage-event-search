'use client'
import {useMemo,useState} from 'react'

type EventItem={
  id:string;
  status:string;
  title:string;
  genre:string;
  needs:string;
  start:string;
  startLabel:string;
  endLabel:string;
  url:string
}

const getStartTime = (start:string) => {
  if (!start) return "";
  return start.slice(11,16);
};

const getEndTime = (
  endLabel:string
) => {
  const match =
    endLabel.match(
      /(\d{1,2}:\d{2})/
    );

  return match
    ? match[1].padStart(5,'0')
    : "";
};

const weekdayNames = [
  "日","月","火","水","木","金","土"
];

const getWeekday = (dateString:string) => {
  const d = new Date(dateString);
  return weekdayNames[d.getDay()];
};

const periods = {
  "1限前":["00:00","09:00"],
  "1限":["09:00","10:35"],
  "2限":["10:45","12:20"],
  "3限":["13:10","14:45"],
  "4限":["14:55","16:30"],
  "5限":["16:40","18:15"],
  "6限":["18:25","20:00"],
  "6限後":["20:00","23:59"]
};


export default function SearchApp({initialEvents}:{initialEvents:EventItem[]}){
const [q,setQ]=useState(''); const [weekday,setWeekday]=useState('');const [genre,setGenre]=useState(''); const [needs,setNeeds]=useState(''); const [from,setFrom]=useState(''); const [to,setTo]=useState(''); const [periodFrom,setPeriodFrom]=useState('');
const [periodTo,setPeriodTo]=useState('');
const [onlyOpen,setOnlyOpen]=useState(true)
const genres=useMemo(()=>Array.from(new Set(initialEvents.flatMap(e=>e.genre.split(',').map(x=>x.trim())).filter(Boolean))).sort(),[initialEvents])
const needOptions=useMemo(()=>Array.from(new Set(initialEvents.flatMap(e=>e.needs.split(',').map(x=>x.trim())).filter(Boolean))).sort(),[initialEvents])
const filtered = useMemo(
  () =>
    initialEvents
      .filter((e) => {

  const eventDate = e.start
    ? new Date(e.start)
    : null;

        // 日付検索時は日時未登録イベントを除外
        if ((from || to) && !eventDate) {
          return false;
        }

        // 受付中のみ
        if (
          onlyOpen &&
          !e.status.includes("受付中")
        ) {
          return false;
        }

        // イベント名検索
        if (
          q &&
          !e.title
            .toLowerCase()
            .includes(q.toLowerCase())
        ) {
          return false;
        }

        // ジャンル検索
        if (
          genre &&
          !e.genre.includes(genre)
        ) {
          return false;
        }

        // ニーズ検索
        if (
          needs &&
          !e.needs.includes(needs)
        ) {
          return false;
        }

        // 開始日
        if (from && eventDate) {
          const fromDate = new Date(
            from + "T00:00:00"
          );

          if (eventDate < fromDate) {
            return false;
          }
        }

        // 終了日
        if (to && eventDate) {
          const limit = new Date(
            to + "T23:59:59"
          );

          if (eventDate > limit) {
            return false;
          }
        }

        // 曜日
        if (
  weekday &&
  eventDate &&
  getWeekday(e.start) !== weekday
) {
  return false;
}

if (
  periodFrom || periodTo
){
  if (!eventDate) {
    return false;
  }

  const startTime =
    getStartTime(e.start);

  if (!startTime) {
    return false;
  }

const endTime =
  getEndTime(e.endLabel);

  const startLimit =
    periodFrom
      ? periods[
          periodFrom as keyof typeof periods
        ][0]
      : "00:00";

  const endLimit =
    periodTo
      ? periods[
          periodTo as keyof typeof periods
        ][1]
      : "23:59";

  if (
    startTime < startLimit ||
    startTime > endLimit
  ){
    return false;
  }

  if (
    endTime &&
    (
      endTime < startLimit ||
      endTime > endLimit
    )
  ){
    return false;
  }
}
        return true;
      })
      .sort((a, b) =>
        (a.start || "")
          .localeCompare(b.start || "")
      ),
  [
  initialEvents,
  q,
  genre,
  needs,
  from,
  to,
  weekday,
  periodFrom,
  periodTo,
  onlyOpen
]
);
const clear=()=>{
  setQ('');
  setGenre('');
  setNeeds('');
  setFrom('');
  setTo('');
  setWeekday('');
  setPeriodFrom('');
  setPeriodTo('');
  setOnlyOpen(true);
}
 return <main>
  <header><div className="wrap"><p className="eyebrow">EN-COURAGE EVENT FINDER</p><h1>イベントを、必要なときに。</h1><p className="lead">日時・イベント名・ジャンル・ニーズから絞り込み、申込ページへ直接移動できます。</p></div></header>
  <div className="wrap body">
   <section className="filters" aria-label="検索条件">
    <label className="wide">イベント名<input value={q} onChange={e=>setQ(e.target.value)} placeholder="例：面接対策、コンサル、自己分析" /></label>
    <label>開始日<input type="date" value={from} onChange={e=>setFrom(e.target.value)} /></label>
    <label>終了日<input type="date" value={to} onChange={e=>setTo(e.target.value)} /></label>
    <label>曜日<select
  value={weekday}
  onChange={e=>setWeekday(e.target.value)}
>
  <option value="">全曜日</option>
  <option value="月">月</option>
  <option value="火">火</option>
  <option value="水">水</option>
  <option value="木">木</option>
  <option value="金">金</option>
  <option value="土">土</option>
  <option value="日">日</option>
</select></label>
<label>
開始時限
<select
  value={periodFrom}
  onChange={e=>setPeriodFrom(e.target.value)}
>
  <option value="">指定なし</option>
  <option value="1限前">1限前</option>
  <option value="1限">1限</option>
  <option value="2限">2限</option>
  <option value="3限">3限</option>
  <option value="4限">4限</option>
  <option value="5限">5限</option>
  <option value="6限">6限</option>
  <option value="6限後">6限後</option>
</select>
</label>
<label>
終了時限
<select
  value={periodTo}
  onChange={e=>setPeriodTo(e.target.value)}
>
  <option value="">指定なし</option>
  <option value="1限前">1限前</option>
  <option value="1限">1限</option>
  <option value="2限">2限</option>
  <option value="3限">3限</option>
  <option value="4限">4限</option>
  <option value="5限">5限</option>
  <option value="6限">6限</option>
  <option value="6限後">6限後</option>
</select>
</label>
    <label>ジャンル<select value={genre} onChange={e=>setGenre(e.target.value)}><option value="">すべて</option>{genres.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>ニーズ<select value={needs} onChange={e=>setNeeds(e.target.value)}><option value="">すべて</option>{needOptions.map(x=><option key={x}>{x}</option>)}</select></label>
    <label className="check"><input type="checkbox" checked={onlyOpen} onChange={e=>setOnlyOpen(e.target.checked)} />受付中のみ</label>
    <button className="clear" onClick={clear}>条件をクリア</button>
   </section>
   <div className="summary"><strong>{filtered.length.toLocaleString()}</strong> 件のイベント</div>
  
   
    <section className="cards">{filtered.slice(0,300).map((e,index) =><article key={`${e.id}-${e.start}-${index}`}>
    <div className="meta"><span className="status">{e.status||'イベント'}</span><time>{e.startLabel||'日時未登録'} {e.endLabel}</time></div>
    <h2>{e.title}</h2>
    <div className="tags">{e.genre.split(',').filter(Boolean).slice(0,6).map(x=><span key={x}>{x.trim()}</span>)}</div>
    {e.needs&&<p className="needs"><b>こんな方に：</b>{e.needs}</p>}
    <a className="go" href={e.url} target="_blank" rel="noopener noreferrer">イベント詳細・申込みへ <span>↗</span></a>
   </article>)}</section>
   {filtered.length>300&&<p className="limit">表示を300件に制限しています。条件を追加して絞り込んでください。</p>}
   {filtered.length===0&&<div className="empty">条件に一致するイベントがありません。検索条件を変えてみてください。</div>}
  </div>
 </main>
}
