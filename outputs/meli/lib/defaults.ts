const menu = `#Paragjellë
Brusketë Meli|4.5|Bukë krokante me domate të freskëta, borzilok dhe vaj ulliri.
Djathë i pjekur në furrë|5|Djathë i butë me kore të artë, rigon dhe spec të kuq.
Speca me ajkë|4.5|Speca të pjekur ngadalë, të mbështjellë me ajkë të freskët.
Kërpudha të mbushura|5.5|Kërpudha furre me djathë, hudhër dhe majdanoz.
Pjatë tradicionale shqiptare|9.5|Djathë vendi, suxhuk, turshi e bukë e ngrohtë për ta ndarë bashkë.
Carpaccio viçi|11|Feta të holla viçi të papjekur me rukola, limon dhe parmezan.
#Supa
Supë viçi|3.5|Lëng i pasur viçi me mish të njomë dhe perime rrënjore.
Supë pule|3|Pulë e zier ngadalë me fide, karota dhe majdanoz.
Supë krem kërpudhash|4|Krem i mëndafshtë kërpudhash me trumzë dhe bukë të thekur.
#Sallata
Sallatë Shopska|4|Domate, kastravec e speca me djathë të bardhë të grirë.
Sallatë Greke|5|Perime të freskëta, ullinj, djathë feta dhe rigon.
Sallatë Meli|6.5|Gjethe të njoma me dardhë, arra të pjekura dhe salcë mjalti.
Sallatë me rukola dhe parmezan|6|Rukola e freskët me petëza parmezani e krem balsamik.
Sallatë Cezar|7|Pulë në skarë, sallatë krokante, bukë e thekur dhe salcë Cezar.
#Specialitetet e mishit
Biftek viçi|19|Biftek i pjekur sipas dëshirës suaj, me patate të arta dhe lëngun e mishit.|7
Biftek me salcë kërpudhash|21|Viç i njomë me kërpudha të kaurdisura dhe salcë kremoze.
Biftek me salcë piperi|22|Biftek në skarë me salcë aromatike piperi të gjelbër.
Ribeye Steak 350g|26|Prerje e mermerizuar me kore të karamelizuar dhe kripë deti.|4
T-Bone Steak 500g|32|Dy prerje viçi në një kockë, të pjekura në prush.
Tomahawk Steak 1kg|59|Biftek me kockë të gjatë, i prerë në feta për ta ndarë në tryezë.
Fileto viçi me gjalpë dhe rozmarinë|24|Fileto e butë me gjalpë aromatik, rozmarinë dhe perime të stinës.
Brinjë viçi të pjekura ngadalë|18|Brinjë të lëngshme që ndahen lehtë nga kocka, me pure patatesh.
Medalione viçi|17.5|Medalione të skuqura lehtë në gjalpë me perime të pjekura.
Specialiteti Meli për dy persona|42|Përzgjedhje mishi nga skara me patate, perime dhe salca shtëpie.
#Kuzhina tradicionale
Tavë dheu me mish viçi|9.5|Mish viçi me speca e domate, i shërbyer i nxehtë në enë balte.
Tavë kosi|10|Mish qengji me oriz nën një shtresë kosi të pjekur.
Fërgesë tradicionale|7|Speca e domate të ziera ngadalë me gjizë të freskët.
Flija me mazë|6.5|Shtresa të holla brumi të lyera me mazë e të pjekura në saç.
Mish viçi në saç|14|Viç i pjekur nën prush me patate e qepë të ëmbla.
Qebapa tradicionale|6|Qebapa të sapopjekur me samun të ngrohtë dhe qepë.
Pleskavicë e mbushur|8|Mish i grirë në skarë me zemër djathi të shkrirë.
Suçuk shtëpie|7.5|Suçuk me hudhër e spec të kuq, i pjekur në skarë.
Pjatë e kombinuar për katër persona|48|Mishra të ndryshëm në skarë, garnitura të stinës e bukë e ngrohtë.
#Pasta dhe rizoto
Tagliatelle me mish viçi|11|Shirita paste me copa viçi dhe salcë domatesh të zier ngadalë.
Penne me pulë|8.5|Penne me fileto pule, ajkë dhe parmezan.
Rizoto me kërpudha|9|Oriz kremoz me kërpudha të skuqura në gjalpë dhe trumzë.
Rizoto me biftek|13|Rizoto me parmezan dhe feta të holla bifteku nga skara.
#Ëmbëlsira
Trileçe|3.5|Pandispanjë e njomur në tri lloje qumështi me karamel të butë.
Bakllava shtëpie|3.5|Petë të holla me arra, gjalpë dhe sherbet me limon.
Cheesecake me fruta mali|4.5|Krem djathi mbi biskotë të thërrmuar me salcë frutash mali.
Fondant çokollate|5|Kek i ngrohtë me çokollatë të shkrirë në mes.
Tiramisu|4.5|Biskota me espresso, krem maskarpone dhe kakao.
#Pije
Ujë natyral|1.5|I ftohtë ose në temperaturë ambienti.
Ujë mineral|1.5|Ujë i gazuar me një fetë limoni.
Limonadë shtëpie|3|Limon i shtrydhur, akull dhe nenexhik.
Lëng portokalli i freskët|3.5|Portokaj të shtrydhur në çast.
Pije të gazuara|2|Sipas përzgjedhjes së ditës.
Espresso|1.5|Kafe e shkurtër me aromë të thellë.
Macchiato|1.5|Espresso me pak shkumë qumështi.
Cappuccino|2|Espresso me qumësht të ngrohtë dhe shkumë të dendur.`;
export const areas = ["Ambienti i brendshëm", "Tarraca"];
export const statuses = [
  "Në pritje",
  "Konfirmuar",
  "Anuluar",
  "Përfunduar",
  "Nuk është paraqitur",
  "Refuzuar",
];
export const days = [
  "E hënë",
  "E martë",
  "E mërkurë",
  "E enjte",
  "E premte",
  "E shtunë",
  "E diel",
];
export const defaults = {
  name: "Restaurant Meli",
  address: "R58C+V64, Shakovicë 11050",
  phone: "+38346121211",
  email: "",
  instagram: "",
  facebook: "",
  hours: days.map(() => "11:00-23:00"),
  closed: "",
  duration: 120,
  tables: Array.from({ length: 12 }, (_, i) => ({
    id: "T" + (i + 1),
    area: areas[+(i >= 8)],
    capacity: [2, 4, 6, 10][i % 4],
    enabled: true,
  })),
  gallery: [6, 2, 0, 4, 3, 7].map((i) => "/" + i + ".webp"),
  categories: menu
    .slice(1)
    .split("#")
    .map((part) => {
      const [title, ...rows] = part.trim().split("\n");
      return {
        title,
        items: rows.map((row) => {
          const [name, p, description, img] = row.split("|");
          return {
            name,
            price: +p,
            description,
            image: img ? "/" + img + ".webp" : "",
            signature: !!img,
            available: true,
          };
        }),
      };
    }),
};
export type Config = typeof defaults;
export const price = (n: number) => n.toFixed(2) + " €";
