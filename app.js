// ─── VERİ ───────────────────────────────────────────────────────────────────
const AYLAR = ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];

function yukle(key, varsayilan) {
  try { return JSON.parse(localStorage.getItem(key)) ?? varsayilan; } catch { return varsayilan; }
}
function kaydet(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

let daireler = yukle('daireler', [
  { id: 1, no: "1A", sakin: "Ahmet Yılmaz",  kat: 1, telefon: "0532 111 22 33" },
  { id: 2, no: "1B", sakin: "Fatma Demir",   kat: 1, telefon: "0533 222 33 44" },
  { id: 3, no: "2A", sakin: "Mehmet Kaya",   kat: 2, telefon: "0534 333 44 55" },
  { id: 4, no: "2B", sakin: "Ayşe Çelik",    kat: 2, telefon: "0535 444 55 66" },
  { id: 5, no: "3A", sakin: "Hasan Arslan",  kat: 3, telefon: "0536 555 66 77" },
  { id: 6, no: "3B", sakin: "Zeynep Şahin",  kat: 3, telefon: "0537 666 77 88" },
]);
let duyurular = yukle('duyurular', [
  { id: 1, baslik: "Asansör Bakımı",  icerik: "3 Mayıs Cumartesi asansör bakımda olacaktır.", tarih: "2026-05-01", onem: "orta" },
  { id: 2, baslik: "Genel Toplantı",  icerik: "10 Mayıs Pazar saat 15:00'te genel kurul toplantısı yapılacaktır.", tarih: "2026-05-02", onem: "yuksek" },
]);
let aidatlar   = yukle('aidatlar', {});
let gonderilenler = yukle('gonderilenler', {});
let aidatTutari   = yukle('aidatTutari', 500);
let binaAdi       = yukle('binaAdi', 'Güneş Apartmanı');
let wpSablon      = yukle('wpSablon',
  'Sayın {ad},\n\n🏢 *{bina_adi}* apartmanı {ay} {yil} dönemi aidat bildirimidir.\n\n💰 Aidat Tutarı: *{tutar} ₺*\n📅 Son Ödeme: {ay} ayı sonu\n\nLütfen aidatınızı zamanında yatırmanızı rica ederiz.\n\nSaygılarımızla,\nSite Yönetimi'
);

const bugun = new Date();
let seciliAy  = bugun.getMonth();
let seciliYil = bugun.getFullYear();
let aktifSekme = 'ozet';

function aidatKey(id) { return `${id}_${seciliAy}_${seciliYil}`; }

// ─── RENDER ─────────────────────────────────────────────────────────────────
function render() {
  const odenenler = daireler.filter(d => aidatlar[aidatKey(d.id)]);
  const bekleyenler = daireler.filter(d => !aidatlar[aidatKey(d.id)]);
  const toplamTahsilat = odenenler.length * aidatTutari;
  const bekleyenTutar  = bekleyenler.length * aidatTutari;
  const yuzde = daireler.length ? Math.round((odenenler.length / daireler.length) * 100) : 0;

  const onemRenk  = { yuksek: '#ef4444', orta: '#f59e0b', normal: '#6b7280' };
  const onemLabel = { yuksek: 'Acil', orta: 'Önemli', normal: 'Bilgi' };

  function mesajOlustur(d) {
    return wpSablon
      .replace('{ad}', d.sakin).replace('{bina_adi}', binaAdi)
      .replace('{ay}', AYLAR[seciliAy]).replace('{yil}', seciliYil)
      .replace('{tutar}', aidatTutari.toLocaleString('tr-TR'))
      .replace('{daire_no}', d.no);
  }
  function waLink(d) {
    const tel = d.telefon.replace(/\D/g,'').replace(/^0/,'90');
    return `https://wa.me/${tel}?text=${encodeURIComponent(mesajOlustur(d))}`;
  }

  // NAV
  document.getElementById('nav').innerHTML = ['ozet','aidatlar','whatsapp','duyurular','daireler'].map(s => {
    const labels = { ozet:'Özet', aidatlar:'Aidatlar', whatsapp:'📱 WA', duyurular:'Duyurular', daireler:'Daireler' };
    const isWa = s === 'whatsapp';
    const active = aktifSekme === s;
    return `<button onclick="sekmeAc('${s}')" class="nav-btn ${active?'active':''} ${isWa?'wa':''}">${labels[s]}</button>`;
  }).join('');

  // CONTENT
  let html = '';

  // ── ÖZET
  if (aktifSekme === 'ozet') {
    html = `
    <div class="grid2">
      ${[
        { label:'Ödenen Daire',    val:odenenler.length,                                         sub:`${toplamTahsilat.toLocaleString('tr-TR')} ₺ tahsil`, color:'#22c55e', icon:'✅' },
        { label:'Bekleyen Daire',  val:bekleyenler.length,                                        sub:`${bekleyenTutar.toLocaleString('tr-TR')} ₺ bekliyor`, color:'#ef4444', icon:'⏳' },
        { label:'Toplam Tahsilat', val:`${toplamTahsilat.toLocaleString('tr-TR')} ₺`,             sub:`${AYLAR[seciliAy]} ${seciliYil}`, color:'#c9a96e', icon:'💰' },
        { label:'Duyuru Sayısı',   val:duyurular.length,                                          sub:'Aktif duyuru', color:'#818cf8', icon:'📢' },
      ].map(it=>`
        <div class="card" style="border-color:${it.color}22">
          <div style="font-size:26px">${it.icon}</div>
          <div style="font-size:26px;font-weight:700;color:${it.color};margin:8px 0 4px">${it.val}</div>
          <div style="font-size:13px;font-weight:600;color:#bbb">${it.label}</div>
          <div style="font-size:11px;color:#555;margin-top:2px">${it.sub}</div>
        </div>`).join('')}
    </div>
    <div class="card" style="margin-top:0">
      <div class="section-title">📢 Son Duyurular</div>
      ${duyurular.slice(0,3).map(d=>`
        <div style="display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #2a2f3e">
          <div style="width:6px;height:6px;border-radius:50%;background:${onemRenk[d.onem]};flex-shrink:0"></div>
          <div>
            <div style="font-size:14px;font-weight:600">${d.baslik}</div>
            <div style="font-size:11px;color:#555">${d.tarih}</div>
          </div>
        </div>`).join('')}
    </div>`;
  }

  // ── AİDATLAR
  else if (aktifSekme === 'aidatlar') {
    html = `
    <div class="toolbar">
      <select onchange="ayDegis(this.value)" class="sel">
        ${AYLAR.map((a,i)=>`<option value="${i}" ${i===seciliAy?'selected':''}>${a}</option>`).join('')}
      </select>
      <select onchange="yilDegis(this.value)" class="sel">
        ${[2024,2025,2026].map(y=>`<option value="${y}" ${y===seciliYil?'selected':''}>${y}</option>`).join('')}
      </select>
      <input type="number" value="${aidatTutari}" onchange="tutarDegis(this.value)" class="sel" style="width:80px">
      <span style="font-size:13px;color:#888">₺</span>
      <span style="margin-left:auto;font-size:13px;color:#888"><b style="color:#22c55e">${odenenler.length}</b>/${daireler.length} ödendi</span>
    </div>
    ${daireler.map(d=>{
      const odendi = !!aidatlar[aidatKey(d.id)];
      return `
      <div class="card row" style="border-color:${odendi?'#22c55e33':'#2a2f3e'}">
        <div class="daire-ikon" style="background:${odendi?'#22c55e22':'#2a2f3e'}">${odendi?'✅':'🏠'}</div>
        <div style="flex:1">
          <div style="font-weight:700">Daire ${d.no}</div>
          <div style="font-size:12px;color:#666">${d.sakin} · Kat ${d.kat}</div>
        </div>
        <div style="text-align:right;margin-right:10px">
          <div style="font-weight:700;color:${odendi?'#22c55e':'#c9a96e'}">${aidatTutari.toLocaleString('tr-TR')} ₺</div>
          <div style="font-size:11px;color:${odendi?'#22c55e99':'#888'}">${odendi?'Ödendi':'Bekliyor'}</div>
        </div>
        <button onclick="toggleAidat(${d.id})" class="btn-sm" style="background:${odendi?'#ef444422':'#22c55e22'};color:${odendi?'#ef4444':'#22c55e'}">
          ${odendi?'Geri Al':'Ödendi'}
        </button>
      </div>`;
    }).join('')}
    <div class="card">
      <div style="display:flex;justify-content:space-between;margin-bottom:10px">
        <span style="font-size:13px;color:#888">Tahsilat İlerlemesi</span>
        <span style="font-size:13px;font-weight:700;color:#c9a96e">${yuzde}%</span>
      </div>
      <div style="height:8px;background:#2a2f3e;border-radius:4px;overflow:hidden">
        <div style="height:100%;width:${yuzde}%;background:linear-gradient(90deg,#22c55e,#c9a96e);border-radius:4px;transition:width .5s"></div>
      </div>
    </div>`;
  }

  // ── WHATSAPP
  else if (aktifSekme === 'whatsapp') {
    const onizleme = mesajOlustur(daireler[0] || { sakin:'Ad Soyad', no:'1A' });
    html = `
    <div class="card" style="border-color:#25d36633">
      <div class="section-title" style="color:#25d366">⚙️ Bildirim Ayarları</div>
      <div class="grid3" style="margin-bottom:12px">
        <div>
          <div class="label">Bina Adı</div>
          <input value="${binaAdi}" oninput="binaAdiDegis(this.value)" class="inp">
        </div>
        <div>
          <div class="label">Ay</div>
          <select onchange="ayDegis(this.value)" class="sel w100">
            ${AYLAR.map((a,i)=>`<option value="${i}" ${i===seciliAy?'selected':''}>${a}</option>`).join('')}
          </select>
        </div>
        <div>
          <div class="label">Aidat (₺)</div>
          <input type="number" value="${aidatTutari}" onchange="tutarDegis(this.value)" class="inp">
        </div>
      </div>
      <div class="label">Mesaj Şablonu <span style="color:#444;font-size:10px">{ad} {bina_adi} {ay} {yil} {tutar} {daire_no}</span></div>
      <textarea rows="6" oninput="sablonDegis(this.value)" class="inp" style="font-family:monospace;font-size:12px;resize:vertical">${wpSablon}</textarea>
    </div>

    <div class="card" style="background:#0a1f0f;border-color:#25d36633">
      <div class="section-title" style="color:#25d366">💬 Mesaj Önizlemesi</div>
      <div style="background:#1a3a1f;border-radius:12px;padding:14px;border-top-left-radius:2px">
        <pre style="font-size:12px;color:#d4f5d4;line-height:1.8;white-space:pre-wrap;margin:0;font-family:monospace">${onizleme}</pre>
      </div>
      <div style="font-size:11px;color:#444;margin-top:6px">* ${daireler[0]?.sakin ?? ''} için örnek önizleme</div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <div>
          <div style="font-weight:700;font-size:15px">Gönderim Listesi</div>
          <div style="font-size:12px;color:#666;margin-top:2px">${bekleyenler.length} ödenmemiş · ${odenenler.length} ödemiş</div>
        </div>
        <button onclick="tumunuGonder()" class="btn-wa">📤 Tümüne Gönder (${bekleyenler.length})</button>
      </div>
      ${daireler.map(d=>{
        const odendi = !!aidatlar[aidatKey(d.id)];
        const gndr   = !!gonderilenler[aidatKey(d.id)];
        const renk   = odendi ? '#22c55e' : gndr ? '#25d366' : '#666';
        const durum  = odendi ? 'Ödedi' : gndr ? 'Gönderildi' : 'Bekliyor';
        const ikon   = odendi ? '✅' : gndr ? '📨' : '🏠';
        return `
        <div class="row" style="padding:12px;background:#0f1117;border-radius:10px;margin-bottom:8px;border:1px solid ${odendi?'#22c55e22':gndr?'#25d36633':'#2a2f3e'};opacity:${odendi?0.5:1}">
          <div style="font-size:20px">${ikon}</div>
          <div style="flex:1">
            <div style="font-weight:600;font-size:13px">Daire ${d.no} — ${d.sakin}</div>
            <div style="font-size:11px;color:#555">📞 ${d.telefon}</div>
          </div>
          <div style="font-size:11px;padding:3px 8px;border-radius:6px;font-weight:600;background:${renk}22;color:${renk}">${durum}</div>
          ${!odendi ? `<a href="${waLink(d)}" target="_blank" onclick="gonderildiIsaretle(${d.id})" class="btn-wa-sm">📱 Gönder</a>` : ''}
        </div>`;
      }).join('')}
    </div>`;
  }

  // ── DUYURULAR
  else if (aktifSekme === 'duyurular') {
    html = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button onclick="duyuruFormAc()" class="btn-primary">+ Yeni Duyuru</button>
    </div>
    <div id="duyuru-form" style="display:none" class="card" style="border-color:#c9a96e44;margin-bottom:16px">
      <div class="section-title">Yeni Duyuru Ekle</div>
      <input id="df-baslik" placeholder="Başlık" class="inp" style="margin-bottom:10px">
      <textarea id="df-icerik" placeholder="İçerik..." rows="3" class="inp" style="margin-bottom:10px;resize:vertical"></textarea>
      <div style="display:flex;gap:10px;align-items:center">
        <select id="df-onem" class="sel">
          <option value="normal">Bilgi</option>
          <option value="orta">Önemli</option>
          <option value="yuksek">Acil</option>
        </select>
        <button onclick="duyuruEkle()" class="btn-primary">Ekle</button>
        <button onclick="duyuruFormKapat()" class="btn-sec">İptal</button>
      </div>
    </div>
    ${duyurular.map(d=>`
      <div class="card" style="border-color:${onemRenk[d.onem]}33;border-left:4px solid ${onemRenk[d.onem]};margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
              <span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px;background:${onemRenk[d.onem]}22;color:${onemRenk[d.onem]}">${onemLabel[d.onem].toUpperCase()}</span>
              <span style="font-size:11px;color:#555">${d.tarih}</span>
            </div>
            <div style="font-weight:700;font-size:15px;margin-bottom:6px">${d.baslik}</div>
            <div style="font-size:13px;color:#999;line-height:1.6">${d.icerik}</div>
          </div>
          <button onclick="duyuruSil(${d.id})" style="background:none;border:none;color:#555;cursor:pointer;font-size:18px;padding:4px;margin-left:10px">✕</button>
        </div>
      </div>`).join('')}`;
  }

  // ── DAİRELER
  else if (aktifSekme === 'daireler') {
    html = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button onclick="daireFormAc()" class="btn-primary">+ Daire Ekle</button>
    </div>
    <div id="daire-form" style="display:none" class="card" style="border-color:#c9a96e44;margin-bottom:16px">
      <div class="section-title">Yeni Daire Ekle</div>
      <div class="grid2" style="margin-bottom:10px">
        <input id="df-no"     placeholder="Daire No (ör: 4A)" class="inp">
        <input id="df-kat"    placeholder="Kat" type="number"  class="inp">
        <input id="df-sakin"  placeholder="Sakin Adı Soyadı"   class="inp">
        <input id="df-tel"    placeholder="Telefon"            class="inp">
      </div>
      <div style="display:flex;gap:10px">
        <button onclick="daireEkle()" class="btn-primary">Ekle</button>
        <button onclick="daireFormKapat()" class="btn-sec">İptal</button>
      </div>
    </div>
    <div class="grid2">
      ${daireler.map(d=>`
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <div style="font-size:22px;font-weight:800;color:#c9a96e">${d.no}</div>
            <span style="font-size:11px;color:#555;background:#2a2f3e;padding:3px 8px;border-radius:6px">Kat ${d.kat}</span>
          </div>
          <div style="font-weight:600;font-size:14px">${d.sakin}</div>
          <div style="font-size:12px;color:#555;margin-top:4px">📞 ${d.telefon}</div>
        </div>`).join('')}
    </div>`;
  }

  document.getElementById('content').innerHTML = html;
}

// ─── EYLEMLER ────────────────────────────────────────────────────────────────
window.sekmeAc = s => { aktifSekme = s; render(); };
window.ayDegis = v => { seciliAy = +v; render(); };
window.yilDegis = v => { seciliYil = +v; render(); };
window.tutarDegis = v => { aidatTutari = +v; kaydet('aidatTutari', aidatTutari); render(); };
window.binaAdiDegis = v => { binaAdi = v; kaydet('binaAdi', binaAdi); render(); };
window.sablonDegis = v => { wpSablon = v; kaydet('wpSablon', wpSablon); render(); };

window.toggleAidat = id => {
  const k = aidatKey(id);
  aidatlar[k] = !aidatlar[k];
  kaydet('aidatlar', aidatlar);
  render();
};

window.gonderildiIsaretle = id => {
  gonderilenler[aidatKey(id)] = true;
  kaydet('gonderilenler', gonderilenler);
};

window.tumunuGonder = () => {
  const bekleyenler = daireler.filter(d => !aidatlar[aidatKey(d.id)]);
  bekleyenler.forEach((d, i) => {
    const tel = d.telefon.replace(/\D/g,'').replace(/^0/,'90');
    const mesaj = wpSablon
      .replace('{ad}', d.sakin).replace('{bina_adi}', binaAdi)
      .replace('{ay}', AYLAR[seciliAy]).replace('{yil}', seciliYil)
      .replace('{tutar}', aidatTutari.toLocaleString('tr-TR'))
      .replace('{daire_no}', d.no);
    setTimeout(() => {
      window.open(`https://wa.me/${tel}?text=${encodeURIComponent(mesaj)}`, '_blank');
      gonderildiIsaretle(d.id);
    }, i * 400);
  });
  setTimeout(render, bekleyenler.length * 400 + 100);
};

window.duyuruFormAc  = () => { document.getElementById('duyuru-form').style.display='block'; };
window.duyuruFormKapat = () => { document.getElementById('duyuru-form').style.display='none'; };
window.duyuruEkle = () => {
  const b = document.getElementById('df-baslik').value.trim();
  const ic = document.getElementById('df-icerik').value.trim();
  if (!b || !ic) return;
  duyurular.unshift({ id: Date.now(), baslik: b, icerik: ic, onem: document.getElementById('df-onem').value, tarih: new Date().toISOString().split('T')[0] });
  kaydet('duyurular', duyurular);
  render();
};
window.duyuruSil = id => { duyurular = duyurular.filter(d => d.id !== id); kaydet('duyurular', duyurular); render(); };

window.daireFormAc   = () => { document.getElementById('daire-form').style.display='block'; };
window.daireFormKapat= () => { document.getElementById('daire-form').style.display='none'; };
window.daireEkle = () => {
  const no = document.getElementById('df-no').value.trim();
  const sakin = document.getElementById('df-sakin').value.trim();
  if (!no || !sakin) return;
  daireler.push({ id: Date.now(), no, sakin, kat: +document.getElementById('df-kat').value, telefon: document.getElementById('df-tel').value.trim() });
  kaydet('daireler', daireler);
  render();
};

// ─── BAŞLAT ──────────────────────────────────────────────────────────────────
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
render();
