/* SYSTEM PRL 1970–1989 */

const KEYS = {
  accounts: "system_prl_accounts_v4",
  session: "system_prl_session_v4",
  works: "system_prl_works_v4",
  reads: "system_prl_reads_v4"
};

const $ = id => document.getElementById(id);
const read = key => {
  try { return JSON.parse(localStorage.getItem(key)) || []; }
  catch { return []; }
};
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
}[char]));

let accounts = read(KEYS.accounts);
let works = read(KEYS.works);
let reads = read(KEYS.reads);
let currentUser = null;
let quizIndex = 0;
let quizAnswered = false;

const unitData = {
  "Obywatel": {
    ranks: ["Obywatel","Aktywny obywatel","Zasłużony obywatel","Przodownik pracy","Wzorowy obywatel"],
    thresholds: [0,20,60,120,200]
  },
  "MO": {
    ranks: ["Milicjant","Starszy milicjant","Sierżant MO","Starszy sierżant MO","Aspirant MO"],
    thresholds: [0,20,60,120,200]
  },
  "ZOMO": {
    ranks: ["Funkcjonariusz","Starszy funkcjonariusz","Kapral","Plutonowy","Sierżant"],
    thresholds: [0,20,60,120,200]
  },
  "LWP": {
    ranks: ["Szeregowy","Starszy szeregowy","Kapral","Plutonowy","Sierżant"],
    thresholds: [0,20,60,120,200]
  },
  "PKP": {
    ranks: ["Pracownik PKP","Starszy pracownik","Brygadzista","Kierownik","Inspektor"],
    thresholds: [0,20,60,120,200]
  },
  "Straż Pożarna": {
    ranks: ["Strażak","Starszy strażak","Sekcyjny","Starszy sekcyjny","Dowódca sekcji"],
    thresholds: [0,20,60,120,200]
  },
  "WOP": {
    ranks: ["Szeregowy WOP","Starszy szeregowy","Kapral WOP","Plutonowy WOP","Sierżant WOP"],
    thresholds: [0,20,60,120,200]
  },
  "Administracja": {
    ranks: ["Referent","Starszy referent","Inspektor","Starszy inspektor","Kierownik"],
    thresholds: [0,20,60,120,200]
  }
};

const units = [
  ["MO","Milicja Obywatelska","Formacja porządkowa PRL, funkcjonująca w latach 1944–1990."],
  ["ZOMO","Zmotoryzowane Odwody MO","Oddziały Milicji Obywatelskiej wykorzystywane między innymi do tłumienia protestów."],
  ["LWP","Ludowe Wojsko Polskie","Siły zbrojne Polskiej Rzeczypospolitej Ludowej."],
  ["PKP","Polskie Koleje Państwowe","Państwowy przewoźnik kolejowy i ważny element gospodarki PRL."],
  ["WOP","Wojska Ochrony Pogranicza","Formacja odpowiedzialna za ochronę granic państwa."],
  ["Straż Pożarna","Straż Pożarna","Formacja odpowiedzialna za ochronę przeciwpożarową i ratownictwo."],
  ["Administracja","Administracja państwowa","Urzędy i instytucje zarządzające państwem."]
];

const people = [
  {
    name:"Edward Gierek",
    years:"1913–2001",
    role:"I sekretarz KC PZPR w latach 1970–1980",
    description:"Polityk, który objął kierownictwo PZPR po wydarzeniach Grudnia 1970. Jego dekada kojarzona jest z inwestycjami, rozwojem przemysłu, zadłużeniem zagranicznym i narastającym kryzysem gospodarczym.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Edward%20Gierek%20%28fototeca.ro%29.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Edward_Gierek"
  },
  {
    name:"Wojciech Jaruzelski",
    years:"1923–2014",
    role:"Generał, I sekretarz KC PZPR i przywódca PRL",
    description:"W 1981 roku wprowadził stan wojenny. W latach 1981–1989 należał do najważniejszych osób sprawujących władzę w Polsce.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Wojciech%20Jaruzelski.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Wojciech_Jaruzelski"
  },
  {
    name:"Władysław Gomułka",
    years:"1905–1982",
    role:"I sekretarz KC PZPR w latach 1956–1970",
    description:"Polityk komunistyczny, który kierował PZPR w okresie poprzedzającym rządy Edwarda Gierka. Odszedł ze stanowiska po protestach robotniczych w grudniu 1970 roku.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/W%C5%82adys%C5%82aw%20Gomu%C5%82ka.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:W%C5%82adys%C5%82aw_Gomu%C5%82ka"
  },
  {
    name:"Bolesław Bierut",
    years:"1892–1956",
    role:"Prezydent Polski i przywódca PZPR",
    description:"Polityk komunistyczny, prezydent Polski w latach 1947–1952 i jedna z najważniejszych postaci okresu stalinizmu.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Boles%C5%82aw%20Bierut.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Boles%C5%82aw_Bierut"
  },
  {
    name:"Józef Cyrankiewicz",
    years:"1911–1989",
    role:"Wieloletni premier PRL",
    description:"Polityk, który przez wiele lat pełnił funkcję premiera. Był jedną z ważnych postaci władz Polski Ludowej.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/J%C3%B3zef%20Cyrankiewicz.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:J%C3%B3zef_Cyrankiewicz"
  },
  {
    name:"Lech Wałęsa",
    years:"ur. 1943",
    role:"Przywódca Solidarności, późniejszy prezydent Polski",
    description:"Działacz opozycji demokratycznej, współtwórca i przewodniczący Solidarności. W 1983 roku otrzymał Pokojową Nagrodę Nobla.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Lech%20Wa%C5%82%C4%99sa.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Lech_Wa%C5%82%C4%99sa"
  },
  {
    name:"Józef Pińkowski",
    years:"1929–2000",
    role:"Prezes Rady Ministrów PRL w latach 1980–1981",
    description:"Ekonomista i polityk. Kierował rządem w okresie narastającego kryzysu politycznego i społecznego w Polsce.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/J%C3%B3zef%20Pi%C5%84kowski.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:J%C3%B3zef_Pi%C5%84kowski"
  },
  {
    name:"Jerzy Popiełuszko",
    years:"1947–1984",
    role:"Kapelan Solidarności",
    description:"Duchowny katolicki związany ze środowiskami opozycyjnymi. Został zamordowany w 1984 roku przez funkcjonariuszy Służby Bezpieczeństwa.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Jerzy%20Popie%C5%82uszko.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Jerzy_Popie%C5%82uszko"
  },
  {
    name:"Anna Walentynowicz",
    years:"1929–2010",
    role:"Działaczka Wolnych Związków Zawodowych i Solidarności",
    description:"Robotnica Stoczni Gdańskiej. Jej zwolnienie z pracy w sierpniu 1980 roku stało się jednym z bezpośrednich powodów rozpoczęcia strajku.",
    image:"https://commons.wikimedia.org/wiki/Special:FilePath/Anna%20Walentynowicz.jpg",
    source:"https://commons.wikimedia.org/wiki/Category:Anna_Walentynowicz"
  }
];

const timelineData = [
  ["1970","Protesty na Wybrzeżu","W grudniu 1970 roku doszło do protestów robotniczych na Wybrzeżu. Władze użyły sił milicyjnych i wojska. Edward Gierek zastąpił Władysława Gomułkę na stanowisku I sekretarza."],
  ["1971","Strajki i spotkania ze stoczniowcami","W styczniu 1971 roku trwały protesty i strajki. Edward Gierek spotykał się ze strajkującymi pracownikami."],
  ["1976","Protesty w Radomiu i Ursusie","Podwyżki cen ogłoszone przez władze doprowadziły do protestów robotniczych. Władze zastosowały represje wobec uczestników."],
  ["1978","Wybór Karola Wojtyły na papieża","Polski kardynał Karol Wojtyła został wybrany papieżem i przyjął imię Jan Paweł II."],
  ["1979","Pierwsza pielgrzymka Jana Pawła II","Papież odwiedził Polskę. Wizyta miała duże znaczenie społeczne i religijne."],
  ["1980","Powstanie Solidarności","Latem 1980 roku fala strajków doprowadziła do podpisania porozumień sierpniowych i powstania niezależnego związku zawodowego Solidarność."],
  ["1981","Wprowadzenie stanu wojennego","13 grudnia 1981 roku wprowadzono stan wojenny. Ograniczono prawa obywatelskie i internowano wielu działaczy opozycji."],
  ["1983","Zniesienie stanu wojennego","Stan wojenny został formalnie zawieszony w grudniu 1982 roku, a zniesiony 22 lipca 1983 roku."],
  ["1984","Śmierć księdza Jerzego Popiełuszki","Duchowny związany z Solidarnością został porwany i zamordowany przez funkcjonariuszy SB."],
  ["1988","Fala strajków","Strajki w wielu zakładach pracy przyczyniły się do rozpoczęcia rozmów między władzami a opozycją."],
  ["1989","Okrągły Stół i wybory","Rozmowy Okrągłego Stołu oraz wybory czerwcowe rozpoczęły zasadniczą zmianę ustroju w Polsce."]
];

const archiveItems = [
  {
    title:"Stan wojenny w dokumentach i fotografiach",
    category:"Archiwum IPN",
    description:"Archiwalne fotografie i dokumenty dotyczące wydarzeń z grudnia 1981 roku.",
    url:"https://archiwum.ipn.gov.pl/pl/aktualnosci/63268,Stan-wojenny-w-dokumentach-i-na-zdjeciach-z-zasobu-Archiwum-IPN.html"
  },
  {
    title:"Fotografie — Stan wojenny 1981–1983",
    category:"Instytut Pamięci Narodowej",
    description:"Zestaw fotografii edukacyjnych związanych ze stanem wojennym.",
    url:"https://edukacja.ipn.gov.pl/edu/materialy-edukacyjne/teki-edukacyjn/stan-wojenny-19811983/155929,Fotografie.html"
  },
  {
    title:"Grudzień 1970",
    category:"Portal edukacyjny IPN",
    description:"Materiały historyczne o protestach robotniczych na Wybrzeżu.",
    url:"https://edukacja.ipn.gov.pl/edu/multimedia-1/portale-edukacyjne/84720,Grudzien-03970.html"
  },
  {
    title:"Protesty robotnicze 1970–1971",
    category:"Ośrodek KARTA",
    description:"Kolekcja fotografii dokumentujących protesty robotnicze.",
    url:"https://www.foto.karta.org.pl/nasze-zbiory/kolekcje/ok_1324_tematyczna_protesty_robotnicze_1970-1971,803,1,zdjecia.html"
  }
];

const defaultWorks = [
  {
    id:"sample1",
    title:"Grudzień 1970 — przyczyny i skutki",
    category:"Historia",
    description:"Opracowanie dotyczące protestów robotniczych na Wybrzeżu, reakcji władz i zmian politycznych.",
    source:"IPN",
    author:"SYSTEM",
    sample:true
  },
  {
    id:"sample2",
    title:"Stan wojenny 1981–1983",
    category:"Stan wojenny",
    description:"Podstawowe informacje o wprowadzeniu stanu wojennego, jego skutkach i ograniczeniach praw obywatelskich.",
    source:"IPN",
    author:"SYSTEM",
    sample:true
  },
  {
    id:"sample3",
    title:"Powstanie Solidarności",
    category:"Historia",
    description:"Historia strajków sierpniowych 1980 roku i powstania niezależnego związku zawodowego.",
    source:"IPN",
    author:"SYSTEM",
    sample:true
  }
];

const quizQuestions = [
  {q:"Kto był I sekretarzem KC PZPR w latach 1970–1980?",a:["Edward Gierek","Wojciech Jaruzelski","Lech Wałęsa"],correct:0},
  {q:"Kto wprowadził stan wojenny w grudniu 1981 roku?",a:["Władysław Gomułka","Wojciech Jaruzelski","Józef Cyrankiewicz"],correct:1},
  {q:"Kto był przywódcą Solidarności?",a:["Bolesław Bierut","Józef Pińkowski","Lech Wałęsa"],correct:2},
  {q:"Która działaczka była związana ze strajkiem w Stoczni Gdańskiej w 1980 roku?",a:["Anna Walentynowicz","Hanna Suchocka","Irena Sendlerowa"],correct:0},
  {q:"Który duchowny został zamordowany przez funkcjonariuszy SB w 1984 roku?",a:["Stefan Wyszyński","Jerzy Popiełuszko","Karol Wojtyła"],correct:1},
  {q:"Kto kierował PZPR przed Edwardem Gierkiem?",a:["Władysław Gomułka","Lech Wałęsa","Józef Pińkowski"],correct:0}
];

function showToast(message){
  const toast = $("toast");
  if(!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2500);
}

function getRank(user){
  const data = unitData[user.unit] || unitData["Obywatel"];
  let index = 0;
  data.thresholds.forEach((value,i)=>{if(user.points >= value) index = i;});
  return data.ranks[index];
}

function getRankProgress(user){
  const data = unitData[user.unit] || unitData["Obywatel"];
  let index = 0;
  data.thresholds.forEach((value,i)=>{if(user.points >= value) index = i;});
  if(index >= data.ranks.length-1) return {percent:100,next:"Maksymalna ranga osiągnięta"};
  const current = data.thresholds[index];
  const next = data.thresholds[index+1];
  const percent = Math.round(((user.points-current)/(next-current))*100);
  return {percent,next:`Następna ranga: ${data.ranks[index+1]} — ${next} pkt`};
}

function updateAccount(){
  const index = accounts.findIndex(a=>a.id===currentUser.id);
  if(index >= 0){
    accounts[index] = currentUser;
    save(KEYS.accounts,accounts);
  }
}

function addPoints(amount){
  currentUser.points += amount;
  updateAccount();
  renderAll();
}

function switchAuth(tab){
  document.querySelectorAll(".auth-tab").forEach(button=>{
    button.classList.toggle("active",button.dataset.authTab===tab);
  });
  $("loginForm").classList.toggle("hidden",tab!=="login");
  $("registerForm").classList.toggle("hidden",tab!=="register");
  $("authMessage").textContent="";
}

document.querySelectorAll("[data-auth-tab]").forEach(button=>{
  button.addEventListener("click",()=>switchAuth(button.dataset.authTab));
});

$("registerForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name = $("registerName").value.trim();
  const password = $("registerPassword").value;
  const unit = $("registerUnit").value;

  if(name.length < 3){
    $("authMessage").textContent="Pseudonim musi mieć minimum 3 znaki.";
    return;
  }
  if(accounts.some(a=>a.name.toLowerCase()===name.toLowerCase())){
    $("authMessage").textContent="Takie konto już istnieje.";
    return;
  }

  const user = {
    id:"PRL-"+Math.random().toString(36).slice(2,8).toUpperCase(),
    name,password,unit,points:0,
    created:new Date().toLocaleDateString("pl-PL"),
    achievements:[]
  };

  accounts.push(user);
  save(KEYS.accounts,accounts);
  currentUser=user;
  localStorage.setItem(KEYS.session,user.id);
  $("registerForm").reset();
  openApp();
  showToast("Konto zostało utworzone.");
});

$("loginForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("loginName").value.trim();
  const password=$("loginPassword").value;
  const user=accounts.find(a=>a.name.toLowerCase()===name.toLowerCase() && a.password===password);

  if(!user){
    $("authMessage").textContent="Nieprawidłowy pseudonim lub hasło.";
    return;
  }
  currentUser=user;
  localStorage.setItem(KEYS.session,user.id);
  $("loginForm").reset();
  openApp();
});

function openApp(){
  $("authScreen").classList.add("hidden");
  $("mainApp").classList.remove("hidden");
  renderAll();
  showPage("dashboard");
}

function logout(){
  localStorage.removeItem(KEYS.session);
  currentUser=null;
  $("mainApp").classList.add("hidden");
  $("authScreen").classList.remove("hidden");
  switchAuth("login");
}

$("logoutBtn").addEventListener("click",logout);

function showPage(name){
  document.querySelectorAll(".page").forEach(page=>page.classList.remove("active"));
  const page=$("page-"+name);
  if(page) page.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link=>{
    link.classList.toggle("active",link.dataset.go===name);
  });

  const labels={
    dashboard:"Pulpit",profile:"Mój profil",personnel:"Personel",
    units:"Jednostki",ranks:"Rangi",history:"Historia PRL",
    gallery:"Galeria postaci",works:"Prace i opracowania",
    archive:"Archiwum ZOMO",achievements:"Osiągnięcia"
  };
  $("pageHeading").textContent=labels[name]||"SYSTEM PRL";
  $("sidebar").classList.remove("open");
  if(name==="ranks") renderRanks();
}

document.querySelectorAll("[data-go]").forEach(button=>{
  button.addEventListener("click",()=>showPage(button.dataset.go));
});

$("mobileMenuBtn").addEventListener("click",()=>$("sidebar").classList.toggle("open"));

function renderDashboard(){
  $("dashPoints").textContent=currentUser.points;
  $("dashRank").textContent=getRank(currentUser);
  $("dashUnit").textContent=currentUser.unit;
  $("dashAchievements").textContent=(currentUser.achievements||[]).length;
  $("dashId").textContent=currentUser.id;
  $("dashName").textContent=currentUser.name;
  $("dashCreated").textContent=currentUser.created;
  $("topbarUser") && ($("topbarUser").textContent=currentUser.name);
  $("currentDate").textContent=new Date().toLocaleDateString("pl-PL",{day:"2-digit",month:"long",year:"numeric"});
  $("sidebarName").textContent=currentUser.name;
  $("sidebarUnit").textContent=currentUser.unit;
  $("sidebarAvatar").textContent=currentUser.name.charAt(0).toUpperCase();
}

function renderProfile(){
  $("profileAvatar").textContent=currentUser.name.charAt(0).toUpperCase();
  $("profileName").textContent=currentUser.name;
  $("profileRank").textContent=getRank(currentUser);
  $("profileUnit").textContent=currentUser.unit;
  $("profileId").textContent=currentUser.id;
  $("profileCreated").textContent=currentUser.created;
  $("profilePoints").textContent=currentUser.points;
  $("editNickname").value=currentUser.name;

  const progress=getRankProgress(currentUser);
  $("profileProgress").style.width=progress.percent+"%";
  $("profileProgressText").textContent=progress.percent+"%";
  $("nextRankText").textContent=progress.next;
}

$("profileForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("editNickname").value.trim();
  if(name.length<3) return showToast("Pseudonim jest za krótki.");
  if(accounts.some(a=>a.id!==currentUser.id && a.name.toLowerCase()===name.toLowerCase())){
    return showToast("Ten pseudonim jest już zajęty.");
  }
  currentUser.name=name;
  updateAccount();
  renderAll();
  showToast("Zapisano nowy pseudonim.");
});

$("deleteAccountBtn").addEventListener("click",()=>{
  if(!confirm("Czy na pewno usunąć konto z tej przeglądarki? Tej operacji nie można cofnąć.")) return;
  accounts=accounts.filter(a=>a.id!==currentUser.id);
  save(KEYS.accounts,accounts);
  logout();
  showToast("Konto usunięte.");
});

function renderPersonnel(){
  $("personnelCount").textContent=`Liczba kont na tym urządzeniu: ${accounts.length}`;
  $("personnelTable").innerHTML=accounts.map(user=>`
    <tr>
      <td>${safe(user.id)}</td>
      <td>${safe(user.name)}</td>
      <td>${safe(user.unit)}</td>
      <td>${safe(getRank(user))}</td>
      <td>${Number(user.points)||0}</td>
    </tr>
  `).join("");
}

function renderUnits(){
  $("unitsGrid").innerHTML=units.map(unit=>`
    <article class="info-card">
      <span class="card-tag">JEDNOSTKA / ${safe(unit[0])}</span>
      <h3>${safe(unit[1])}</h3>
      <p>${safe(unit[2])}</p>
    </article>
  `).join("");
}

function renderRanks(){
  const unit=$("rankUnitSelect").value;
  const data=unitData[unit]||unitData["Obywatel"];
  $("rankList").innerHTML=data.ranks.map((rank,index)=>`
    <div class="rank-row ${currentUser.unit===unit && getRank(currentUser)===rank?"current":""}">
      <strong>${index+1}. ${safe(rank)}</strong>
      <span>${data.thresholds[index]} pkt</span>
    </div>
  `).join("");
}
$("rankUnitSelect").addEventListener("change",renderRanks);

function renderTimeline(){
  $("timeline").innerHTML=timelineData.map(item=>`
    <article class="timeline-item">
      <strong>${safe(item[0])}</strong>
      <h3>${safe(item[1])}</h3>
      <p>${safe(item[2])}</p>
    </article>
  `).join("");
}

function renderGallery(){
  $("galleryGrid").innerHTML=people.map((person,index)=>`
    <article class="person-card">
      <img src="${person.image}" alt="Portret: ${safe(person.name)}"
        loading="lazy"
        onerror="this.onerror=null;this.src='https://placehold.co/600x700/e4dac6/6e302d?text=PORTRET+ARCHIWALNY';">
      <div class="person-card-body">
        <h3>${safe(person.name)}</h3>
        <span class="card-tag">${safe(person.years)}</span>
        <p>${safe(person.role)}</p>
        <button data-person="${index}">POZNAJ POSTAĆ →</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-person]").forEach(button=>{
    button.addEventListener("click",()=>{
      const person=people[Number(button.dataset.person)];
      $("modalContent").innerHTML=`
        <p class="eyebrow">KARTA BIOGRAFICZNA</p>
        <h2>${safe(person.name)}</h2>
        <p><strong>${safe(person.years)}</strong></p>
        <p>${safe(person.role)}</p>
        <p>${safe(person.description)}</p>
        <a href="${person.source}" target="_blank" rel="noopener noreferrer">Zobacz materiały i fotografie w Wikimedia Commons ↗</a>
      `;
      $("detailModal").classList.remove("hidden");
    });
  });
}

function renderQuiz(){
  const question=quizQuestions[quizIndex%quizQuestions.length];
  quizAnswered=false;
  $("quizQuestion").textContent=question.q;
  $("quizFeedback").textContent="";
  $("nextQuizBtn").textContent="NASTĘPNE PYTANIE";
  $("quizAnswers").innerHTML=question.a.map((answer,index)=>`
    <button class="quiz-answer" data-answer="${index}">${safe(answer)}</button>
  `).join("");

  document.querySelectorAll("[data-answer]").forEach(button=>{
    button.addEventListener("click",()=>{
      if(quizAnswered) return;
      quizAnswered=true;
      const selected=Number(button.dataset.answer);
      const correct=question.correct;
      document.querySelectorAll("[data-answer]").forEach(answer=>{
        answer.disabled=true;
        if(Number(answer.dataset.answer)===correct) answer.classList.add("correct");
      });

      if(selected===correct){
        $("quizFeedback").textContent="Poprawna odpowiedź. +2 punkty.";
        addPoints(2);
      }else{
        button.classList.add("wrong");
        $("quizFeedback").textContent="Nie tym razem. Poprawna odpowiedź: "+question.a[correct]+".";
      }
    });
  });
}

$("nextQuizBtn").addEventListener("click",()=>{
  if(!quizAnswered){
    $("quizFeedback").textContent="Najpierw wybierz odpowiedź.";
    return;
  }
  quizIndex++;
  renderQuiz();
});

function renderWorks(){
  if(!works.length){
    works=defaultWorks.slice();
    save(KEYS.works,works);
  }

  $("worksGrid").innerHTML=works.map(work=>`
    <article class="info-card">
      <span class="card-tag">${safe(work.category)} • ${safe(work.author||"SYSTEM")}</span>
      <h3>${safe(work.title)}</h3>
      <p>${safe(work.description)}</p>
      <p>Źródło: ${safe(work.source||"Nie podano")}</p>
      <button class="outline-btn" data-read-work="${safe(work.id)}">PRZECZYTANO (+2 PKT)</button>
    </article>
  `).join("");

  document.querySelectorAll("[data-read-work]").forEach(button=>{
    button.addEventListener("click",()=>{
      const id=button.dataset.readWork;
      const key=currentUser.id+"_"+id;
      if(reads.includes(key)){
        showToast("Ten materiał został już zaliczony.");
        return;
      }
      reads.push(key);
      save(KEYS.reads,reads);
      addPoints(2);
      showToast("Materiał zaliczony. Dodano 2 punkty.");
      renderWorks();
    });
  });
}

$("addWorkForm").addEventListener("submit",event=>{
  event.preventDefault();
  const work={
    id:"work_"+Date.now(),
    title:$("workTitle").value.trim(),
    category:$("workCategory").value,
    description:$("workDescription").value.trim(),
    source:$("workSource").value.trim()||"Nie podano",
    author:currentUser.name
  };
  if(!work.title||!work.description) return;
  works.unshift(work);
  save(KEYS.works,works);
  $("addWorkForm").reset();
  addPoints(10);
  renderWorks();
  showToast("Dodano opracowanie. +10 punktów.");
});

function renderArchive(){
  $("archiveGrid").innerHTML=archiveItems.map(item=>`
    <article class="info-card">
      <span class="card-tag">${safe(item.category)}</span>
      <h3>${safe(item.title)}</h3>
      <p>${safe(item.description)}</p>
      <a href="${item.url}" target="_blank" rel="noopener noreferrer">OTWÓRZ MATERIAŁ ↗</a>
    </article>
  `).join("");
}

const achievementList=[
  ["first_login","Pierwsze logowanie","Utworzenie i uruchomienie konta."],
  ["points_20","Aktywny obywatel","Zdobycie 20 punktów."],
  ["points_100","Zasłużony użytkownik","Zdobycie 100 punktów."],
  ["work_added","Autor opracowania","Dodanie własnej pracy."],
  ["quiz_master","Sprawdzian wiedzy","Zdobycie co najmniej 10 punktów w quizie."]
];

function checkAchievements(){
  const unlocked=currentUser.achievements||[];
  const conditions={
    first_login:true,
    points_20:currentUser.points>=20,
    points_100:currentUser.points>=100,
    work_added:works.some(w=>w.author===currentUser.name),
    quiz_master:currentUser.points>=10
  };
  let changed=false;
  achievementList.forEach(item=>{
    if(conditions[item[0]]&&!unlocked.includes(item[0])){
      unlocked.push(item[0]);
      changed=true;
    }
  });
  if(changed){
    currentUser.achievements=unlocked;
    updateAccount();
  }
}

function renderAchievements(){
  checkAchievements();
  const unlocked=currentUser.achievements||[];
  $("achievementUnlocked").textContent=unlocked.length;
  $("achievementRemaining").textContent=achievementList.length-unlocked.length;
  $("achievementsGrid").innerHTML=achievementList.map(item=>{
    const active=unlocked.includes(item[0]);
    return `
      <article class="info-card achievement-card ${active?"":"locked"}">
        <span class="card-tag">${active?"ODblokowano":"ZABLOKOWANE"}</span>
        <h3>${active?"★":"◇"} ${safe(item[1])}</h3>
        <p>${safe(item[2])}</p>
      </article>
    `;
  }).join("");
}

function renderAll(){
  renderDashboard();
  renderProfile();
  renderPersonnel();
  renderUnits();
  renderRanks();
  renderTimeline();
  renderGallery();
  renderQuiz();
  renderWorks();
  renderArchive();
  renderAchievements();
}

document.querySelectorAll("[data-close-modal]").forEach(button=>{
  button.addEventListener("click",()=>$("detailModal").classList.add("hidden"));
});

$("detailModal").addEventListener("click",event=>{
  if(event.target.classList.contains("modal-backdrop")){
    $("detailModal").classList.add("hidden");
  }
});

/* Uruchomienie aplikacji */
const sessionId=localStorage.getItem(KEYS.session);
if(sessionId){
  const found=accounts.find(user=>user.id===sessionId);
  if(found){
    currentUser=found;
    openApp();
  }else{
    localStorage.removeItem(KEYS.session);
  }
}
