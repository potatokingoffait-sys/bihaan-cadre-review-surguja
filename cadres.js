/**
 * Complete KPI, Section-E, and Consolidation Schemas for all 10 CGSRLM Surguja Cadres
 * Extracted directly from the official Surguja SRLM Monthly Review Formats
 */
const SURGUJA_BLOCKS = [
  "अंबिकापुर (Ambikapur)",
  "लखनपुर (Lakhanpur)",
  "उदयपुर (Udaipur)",
  "लुण्ड्रा (Lundra)",
  "बतौली (Batouli)",
  "सीतापुर (Sitapur)",
  "मैनपाट (Mainpat)",
  "अन्य / विशेष संकुल"
];

const CADRE_SCHEMAS = {
  PRP: {
    code: "PRP",
    titleHi: "पीआरपी (PRP) का मासिक कार्य प्रतिवेदन",
    titleEn: "Cluster Coordinator / PRP Monthly Progress Report",
    hierarchy: "CLF → BMMU → DMMU",
    hasScoring: true,
    unitLabel: "मासिक भौतिक लक्ष्य / उपलब्धि",
    sections: [
      {
        name: "मुख्य निष्पादन संकेतक (KPI Points - SOP आधार)",
        maxMarks: 100,
        kpis: [
          { id: 1, text: "संस्थागत विकास एवं बैठकें: संकुल अंतर्गत निर्धारित कुल ग्राम संगठनों (VOs) की नियमित मासिक बैठकों का आयोजन एवं समीक्षा ई सी के माध्यम से सुनिश्चित कराना", maxMarks: 6, defaultTarget: "", evidence: "बैठक पंजी" },
          { id: 2, text: "सीएलएफ कार्यकारिणी समिति (EC) बैठक का नियमित एवं कोरम (1/3) सहित आयोजन (SOP अनुसार) सुनिश्चित कराना", maxMarks: 6, defaultTarget: "01 बैठक", evidence: "प्रस्ताव पंजी" },
          { id: 3, text: "उप-समितियों की सक्रियता: सीएलएफ की उप-समितियों (निगरानी, सामाजिक, आजीविका आदि) की मासिक बैठक व समीक्षा कराना", maxMarks: 5, defaultTarget: "मासिक", evidence: "उप-समिति मिनिट्स" },
          { id: 4, text: "विशेष व वंचित परिवारों का समावेशन: एससी/एसटी, अति-गरीब व छूटे परिवारों का नवीन समूह गठन/जुड़ाव सुनिश्चित कराना", maxMarks: 5, defaultTarget: "", evidence: "सदस्यता पंजी" },
          { id: 5, text: "स्व-सहायता समूहों की 05 सूत्र अनुपालन निगरानी एवं 'ए' ग्रेडिंग में उन्नयन (कम से कम 80% 'ए' ग्रेड) सुनिश्चित कराना", maxMarks: 7, defaultTarget: "", evidence: "ग्रेडिंग रजिस्टर" },
          { id: 6, text: "सामुदायिक निवेश निधि (CIF) एवं चक्रीय निधि (RF) वितरण: अनुमोदित एमसीपी (MCP) अनुसार पूंजी प्रदाय सुनिश्चित कराना", maxMarks: 6, defaultTarget: "", evidence: "वितरण पंजी" },
          { id: 7, text: "ऋण वापसी एवं डीसीबी (DCB) अनुश्रवण: ग्राम संगठनों से सीएलएफ को निर्धारित मासिक किस्त व ब्याज की शत-प्रतिशत री-पेमेंट सुनिश्चित कराना", maxMarks: 7, defaultTarget: "", evidence: "डीसीबी रजिस्टर" },
          { id: 8, text: "बैंक क्रेडिट लिंकेज (CCL): बैंक शाखाओं से समन्वय कर समूहों का क्रेडिट लिंकेज व नवीनीकरण प्रकरण तैयार/स्वीकृत कराना", maxMarks: 6, defaultTarget: "", evidence: "बैंक स्वीकृति पत्र" },
          { id: 9, text: "आदर्श वित्तीय नियमावली: सीएलएफ में दोहरी लेखा प्रणाली, कैश लिमिट (अधिकतम 5000) एवं चेक संचालन अनुपालन कराना", maxMarks: 5, defaultTarget: "अनिवार्य", evidence: "लेखा बही" },
          { id: 10, text: "आंतरिक एवं वैधानिक अंकेक्षण (Audit): समयबद्ध ऑडिट कराना एवं पाई गई त्रुटियों का निराकरण (SOP पृ. 56) कराना", maxMarks: 6, defaultTarget: "", evidence: "ऑडिट प्रतिवेदन" },
          { id: 11, text: "सामुदायिक कैडर प्रबंधन: आरबीके, एफएलसीआरपी, उद्योग सखी, बैंक सखी आदि के कार्यों का पाक्षिक/मासिक मूल्यांकन व मानदेय प्रस्ताव कराना", maxMarks: 6, defaultTarget: "मासिक", evidence: "कार्य मूल्यांकन पंजी" },
          { id: 12, text: "कैडर्स की क्षमता संवर्धन: प्रशिक्षण आवश्यकता पहचान (TNA) कर संकुल स्तर पर रिफ्रेशर प्रशिक्षण का आयोजन कराना", maxMarks: 5, defaultTarget: "", evidence: "प्रशिक्षण पंजी" },
          { id: 13, text: "LokOS / MIS डेटा अद्यतनीकरण: कम्प्यूटर ऑपरेटर के माध्यम से प्रति माह 10 तारीख तक समस्त प्रोफाइल्स व ट्रांजैक्शन अपडेट कराना", maxMarks: 6, defaultTarget: "10 तारीख तक", evidence: "MIS स्टेटस रिपोर्ट" },
          { id: 14, text: "सीएलएफ रिकॉर्ड सुरक्षा: आवक-जावक, स्थायी संपत्ति, स्टॉक, बिल-वाउचर व बैंक रिकंसिलिएशन अद्यतन संधारण कराना", maxMarks: 5, defaultTarget: "नियमित", evidence: "सत्यापन टीप" },
          { id: 15, text: "आजीविका गतिविधियों का विस्तार: कृषि, पशुपालन व गैर-कृषि व्यक्तिगत/सामूहिक सूक्ष्म उद्यमों का संचालन व लिंकेज कराना", maxMarks: 5, defaultTarget: "", evidence: "आजीविका रजिस्टर" },
          { id: 16, text: "युवा कौशल प्रशिक्षण नामांकन: DDU-GKY, R-SETI एवं लाइवलीहुड कॉलेज हेतु पात्र ग्रामीण युवाओं का चिन्हांकन व मोबिलाइजेशन कराना", maxMarks: 4, defaultTarget: "", evidence: "नामांकन सूची" },
          { id: 17, text: "शासकीय योजनाओं से अभिसरण (Convergence): मनरेगा (VBG-RAM-G), स्वास्थ्य, पोषण, पेंशन, पीएम आवास आदि से वंचित परिवारों को जोड़ना", maxMarks: 6, defaultTarget: "", evidence: "लाभान्वित सूची" },
          { id: 18, text: "वार्षिक आमसभा (GB): वित्तीय वर्ष समाप्ति के 3 माह भीतर वार्षिक आमसभा तैयारी व सफल क्रियान्वयन कराना", maxMarks: 4, defaultTarget: "वार्षिक", evidence: "जीबी मिनिट्स" }
        ]
      }
    ],
    sectionEFields: [
      { key: "district_extra_task", label: "जिला कार्यालय द्वारा दिया गया अतिरिक्त कार्य का विवरण", labelEn: "Details of additional work given by the District Office", type: "text" },
      { key: "janpad_extra_task", label: "जनपद कार्यालय द्वारा दिया गया अतिरिक्त कार्य का विवरण", labelEn: "Details of additional work given by the Janpad / Block Office", type: "text" }
    ]
  },

  SVEP_CRP_EP: {
    code: "SVEP_CRP_EP",
    titleHi: "SVEP CRP-EP (Non-Farm Cadre) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Start-up Village Entrepreneurship Programme (Non-Farm)",
    hierarchy: "CLF → BMMU/BRC → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: संभावित उद्यमी पहचान, उद्यामिता प्रशिक्षण (EDP) एवं व्यवसाय योजना निर्माण",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "SHG परिवारों में गैर-कृषि स्टार्ट-अप (विनिर्माण, व्यापार व सेवा क्षेत्र) हेतु उद्यमी चिन्हांकन", maxMarks: 10, evidence: "उद्यमी सर्वे पंजी" },
          { id: 2, text: "चिन्हित उद्यमियों को RSETI / BRC के माध्यम से उद्यामिता विकास प्रशिक्षण (EDP / Skill)", maxMarks: 10, evidence: "प्रशिक्षण प्रमाण पत्र" },
          { id: 3, text: "व्यवहार्य व्यवसाय योजना (Viable Business Plan) तैयार कर CLF/BRC में अनुमोदन हेतु प्रस्तुति", maxMarks: 10, evidence: "अनुमोदित बिजनेस प्लान" }
        ]
      },
      {
        name: "खंड-ब: उद्यम वित्त पोषण (CEF / बैंक लिंकेज), इकाई स्थापना एवं ऋण वसूली",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "सामुदायिक उद्यम निधि (CEF) / CIF के माध्यम से स्वीकृत व्यवसाय योजना पर ऋण वितरण", maxMarks: 9, evidence: "CLF CEF वितरण पंजी" },
          { id: 5, text: "बैंक लिंकेज (मुद्रा ऋण, PMEGP, PMFME, स्टैंड-अप इंडिया) हेतु पत्रावली व ऋण स्वीकृति", maxMarks: 7, evidence: "बैंक स्वीकृति पत्र" },
          { id: 6, text: "नई गैर-कृषि स्टार्ट-अप इकाइयों की भौतिक स्थापना एवं मौजूदा उद्यमों का विस्तार (Scale-up)", maxMarks: 7, evidence: "भौतिक सत्यापन व फोटो" },
          { id: 7, text: "वितरित CEF / उद्यम ऋण की समय पर मासिक किश्त वसूली (100% Repayment) फॉलो-अप", maxMarks: 7, evidence: "CLF CEF वसूली पंजी" }
        ]
      },
      {
        name: "खंड-स: उद्यम बहीखाता, वैधानिक पंजीयन एवं बाजार लिंकेज (OSF Services)",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "उद्यमियों की दैनिक आय-व्यय पुस्तिका (Business Bookkeeping) व मासिक लाभ-हानि (P&L) लेखन", maxMarks: 9, evidence: "उद्यम रोकड़ बही/P&L" },
          { id: 9, text: "उद्यम पंजीयन (Udyam), FSSAI फूड लाइसेंस, GST या स्थानीय गुमाश्ता पंजीयन पूर्ण कराना", maxMarks: 8, evidence: "पंजीयन प्रमाण पत्र" },
          { id: 10, text: "पैकेजिंग-ब्रांडिंग सुधार व बिहान बाजार / स्थानीय हाट / संस्थागत खरीदारों से बाजार जुड़ाव", maxMarks: 8, evidence: "विक्रय व प्रदर्शनी पंजी" }
        ]
      },
      {
        name: "खंड-द: लखपति दीदी ट्रैकिंग, डिजिटल प्रविष्टि एवं संस्थागत अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "गैर-कृषि उद्यम से ₹1 लाख+ वार्षिक आय अर्जित करने वाली 'लखपति दीदी' उद्यमियों की ट्रैकिंग", maxMarks: 8, evidence: "लखपति दीदी प्रोफाइल" },
          { id: 12, text: "SVEP MIS / LokOS पोर्टल पर मासिक प्रविष्टि व CLF/VO समीक्षा बैठकों में उपस्थिति", maxMarks: 7, evidence: "MIS / CLF पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "active_enterprises", label: "कुल कार्यरत SVEP उद्यम", labelEn: "Total Active SVEP Enterprises", type: "number" },
      { key: "new_enterprises", label: "माह में स्थापित नए उद्यम", labelEn: "New Enterprises Established in Month", type: "number" },
      { key: "cef_disbursed", label: "कुल CEF ऋण वितरण (₹)", labelEn: "Total CEF Loan Disbursed (₹)", type: "number" },
      { key: "cef_repayment_pct", label: "CEF ऋण वसूली दर (%)", labelEn: "CEF Loan Repayment Rate (%)", type: "number" },
      { key: "monthly_turnover", label: "उद्यमों का कुल मासिक टर्नओवर (₹)", labelEn: "Total Monthly Turnover of Enterprises (₹)", type: "number" },
      { key: "lakhpati_didi_count", label: "लखपति दीदी उद्यमी संख्या", labelEn: "Lakhpati Didi Entrepreneur Count", type: "number" }
    ]
  },

  RBK: {
    code: "RBK",
    titleHi: "रिसोर्स बुककीपर (Resource Bookkeeper - RBK) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Resource Bookkeeper (RBK) Monthly Review",
    hierarchy: "VO → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: संस्थागत बैठक एवं बही-खाता अद्यतनीकरण (Bookkeeping & Registers)",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "आवंटित ग्राम संगठनों (VO) की मासिक बैठकों में उपस्थिति एवं कार्यवृत्त लेखन", maxMarks: 10, evidence: "VO बैठक पंजी" },
          { id: 2, text: "समस्त सक्रिय SHG की पंचसूत्र पुस्तिका व रोकड़ बही (Cashbook) अद्यतन", maxMarks: 10, evidence: "SHG रोकड़ बही" },
          { id: 3, text: "VO स्तर पर रोकड़ बही, सामान्य खाता बही (General Ledger) व स्टॉक पंजी पूर्ण", maxMarks: 10, evidence: "VO लेजर व क्लोजिंग" }
        ]
      },
      {
        name: "खंड-ब: वित्तीय लेनदेन, ऋण वसूली एवं बैंक लिंकेज प्रबंधन",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "मासिक बचत एवं आंतरिक ऋण (Internal Lending) वसूली की लेखा प्रविष्टि", maxMarks: 8, evidence: "बचत-ऋण पुस्तिका" },
          { id: 5, text: "VO को प्राप्त RF / CIF / VRF निधि का उपयोग एवं 100% लेखांकन", maxMarks: 8, evidence: "CIF वाउचर व पासबुक" },
          { id: 6, text: "बैंक लिंकेज (CCL) स्वीकृत व नवीनीकरण हेतु पात्र SHG की फाइल व लेखा तैयारी", maxMarks: 7, evidence: "MCP व बैंक पत्रावली" },
          { id: 7, text: "अतिदेय ऋण (Overdue / NPA) वाले SHG/सदस्यों की सूची व फॉलो-अप लेखांकन", maxMarks: 7, evidence: "डिफॉल्टर ट्रैकिंग शीट" }
        ]
      },
      {
        name: "खंड-स: डिजिटल पोर्टल (LokOS) एवं मासिक वित्तीय समाधान (Reconciliation)",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "LokOS ऐप/पोर्टल पर SHG एवं VO के मासिक लेनदेन (Cut-off) की लाइव प्रविष्टि", maxMarks: 10, evidence: "LokOS डैशबोर्ड" },
          { id: 9, text: "नवीन सदस्यों/समूहों का प्रोफाइल एवं बैंक खाता सत्यापन (LokOS Sync)", maxMarks: 7, evidence: "LokOS अप्रूवल स्टेटस" },
          { id: 10, text: "माह के अंत में बैंक पासबुक शेष और रोकड़ बही शेष का मिलान (BRS)", maxMarks: 8, evidence: "बैंक समाधान विवरण" }
        ]
      },
      {
        name: "खंड-द: प्रशिक्षण, ऑडिट सहयोग एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "नवगठित / कमजोर SHG के पदाधिकारियों (अध्यक्ष/सचिव/कोषाध्यक्ष) को बही लेखन प्रशिक्षण", maxMarks: 8, evidence: "प्रशिक्षण उपस्थिति" },
          { id: 12, text: "CLF की मासिक बैठक में समय पर उपस्थिति व पिछले माह की त्रुटियों का निराकरण", maxMarks: 7, evidence: "CLF कार्यवाही पंजी", defaultTarget: "1" }
        ]
      }
    ],
    sectionEFields: [
      { key: "total_savings", label: "कुल बचत राशि (माह अंत तक ₹)", labelEn: "Total Savings Amount (Up to Month End ₹)", type: "number" },
      { key: "total_cif_rf", label: "कुल CIF/RF प्राप्त राशि (₹)", labelEn: "Total CIF/RF Received Amount (₹)", type: "number" },
      { key: "monthly_loan_disbursed", label: "माह में कुल ऋण वितरण (₹)", labelEn: "Total Loan Disbursed in Month (₹)", type: "number" },
      { key: "monthly_loan_recovered", label: "माह में कुल ऋण वसूली (₹)", labelEn: "Total Loan Recovered in Month (₹)", type: "number" },
      { key: "total_overdue", label: "कुल अतिदेय (Overdue) राशि (₹)", labelEn: "Total Overdue Amount (₹)", type: "number" },
      { key: "recovery_pct", label: "मांग के विरुद्ध वसूली (%)", labelEn: "Recovery Against Demand (%)", type: "number" }
    ]
  },

  POSHAN_SAKHI: {
    code: "POSHAN_SAKHI",
    titleHi: "FNHW - पोषण सखी मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Food, Nutrition, Health & WASH (Poshan Sakhi) Review",
    hierarchy: "VO → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: संस्थागत बैठकों में FNHW चर्चा एवं व्यवहार परिवर्तन (SBCC)",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "आवंटित ग्राम संगठनों (VO) की मासिक बैठक व FNHW उप-समिति बैठक में सहभागिता", maxMarks: 10, evidence: "VO बैठक पंजी" },
          { id: 2, text: "समस्त SHG की साप्ताहिक/मासिक बैठक में दस्तक/PLA मॉड्यूल पर स्वास्थ्य-पोषण चर्चा", maxMarks: 10, evidence: "SHG कार्यवाही पंजी" },
          { id: 3, text: "ग्राम स्तर पर पोषण रैली, अन्नप्राशन, गोदभराई या स्वच्छता जागरूकता अभियान आयोजन", maxMarks: 10, evidence: "फोटो व उपस्थिति पंजी" }
        ]
      },
      {
        name: "खंड-ब: लक्षित परिवार गृह भेंट (Home Visit) एवं मातृ-शिशु स्वास्थ्य निगरानी",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "गर्भवती महिलाओं (PW) के परिवारों में गृह भेंट (ANC जांच, IFA गोली व पोषण आहार सलाह)", maxMarks: 8, evidence: "गृह भेंट डायरी" },
          { id: 5, text: "धात्री माताओं एवं 0–2 वर्ष के बच्चों के परिवारों में गृह भेंट (स्तनपान व ऊपरी आहार)", maxMarks: 8, evidence: "गृह भेंट डायरी" },
          { id: 6, text: "चिन्हित अति-कुपोषित (SAM/MAM) बच्चों व एनीमिक किशोरियों/महिलाओं का विशेष फॉलो-अप", maxMarks: 7, evidence: "ट्रैकिंग रजिस्टर" },
          { id: 7, text: "ग्राम स्वास्थ्य, स्वच्छता एवं पोषण दिवस (VHSND) में SHG सदस्यों की उपस्थिति सुनिश्चित करना", maxMarks: 7, evidence: "AWW/ANM सत्यापन" }
        ]
      },
      {
        name: "खंड-स: पोषण संवेदनशील आजीविका (Agri-Nutri) एवं स्वच्छता (WASH)",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "SHG परिवारों में पोषण वाटिका (Nutri-Garden) की स्थापना एवं मौसमी साग-सब्जी उत्पादन", maxMarks: 10, evidence: "VO सर्वे व फोटो" },
          { id: 9, text: "बैकयार्ड पोल्ट्री / बकरीपालन / श्रीअन्न (Millets) व स्थानीय पौष्टिक आहार उपभोग प्रोत्साहन", maxMarks: 8, evidence: "SHG रिपोर्ट" },
          { id: 10, text: "SHG परिवारों में शौचालय उपयोग, हाथ धुलाई, स्वच्छ पेयजल व मासिक धर्म स्वच्छता (MHM)", maxMarks: 7, evidence: "WASH चेकलिस्ट" }
        ]
      },
      {
        name: "खंड-द: अंतर-विभागीय अभिसरण (Convergence), डिजिटल प्रविष्टि एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "आंगनबाड़ी (ICDS), मितानिन (ASHA) व स्वास्थ्य केंद्र से समन्वय कर सरकारी योजनाओं का लाभ", maxMarks: 8, evidence: "अभिसरण सूची" },
          { id: 12, text: "LokOS / FNHW डिजिटल पोर्टल पर मासिक डेटा अपलोड एवं CLF समीक्षा बैठक में उपस्थिति", maxMarks: 7, evidence: "LokOS / CLF पंजी", defaultTarget: "1" }
        ]
      }
    ],
    sectionEFields: [
      { key: "pw_lm_total", label: "कुल गर्भवती व धात्री महिलाएं", labelEn: "Total Pregnant & Lactating Women", type: "number" },
      { key: "sam_mam_count", label: "कुल चिन्हित SAM / MAM बच्चे", labelEn: "Total Identified SAM / MAM Children", type: "number" },
      { key: "active_nutri_gardens", label: "सक्रिय पोषण वाटिका (कुल संख्या)", labelEn: "Active Nutri-Gardens (Total Count)", type: "number" },
      { key: "vhsnd_beneficiaries", label: "VHSND में लाभान्वित SHG सदस्य", labelEn: "SHG Members Benefited in VHSND", type: "number" },
      { key: "vrf_health_loan", label: "VRF / स्वास्थ्य ऋण लाभार्थी", labelEn: "VRF / Health Loan Beneficiaries", type: "number" },
      { key: "children_normalized", label: "सामान्य श्रेणी में आए बच्चे (माह में)", labelEn: "Children Normalized in Month", type: "number" }
    ]
  },

  PASHU_SAKHI: {
    code: "PASHU_SAKHI",
    titleHi: "पशु सखी (Pashu Sakhi) मासिक कार्य प्रगति प्रतिवेदन एवं VO समीक्षा",
    titleEn: "Pashu Sakhi (Livestock Cadre) Monthly Review",
    hierarchy: "Pashu Sakhi → VO → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: पशु स्वास्थ्य संरक्षण, टीकाकरण एवं प्राथमिक उपचार सेवाएं",
        maxMarks: 35,
        kpis: [
          { id: 1, text: "बकरी, कुक्कुट, सूकर व गोवंश का मौसमी टीकाकरण (PPR, FMD, रानीखेत आदि)", maxMarks: 12, evidence: "टीकाकरण पंजी व AVFO" },
          { id: 2, text: "पशुओं में नियमित कृमिनाशन (Deworming) एवं बाह्य परजीवी नियंत्रण (Tix/Mites)", maxMarks: 10, evidence: "सेवा रजिस्टर व रसीद" },
          { id: 3, text: "बीमार पशुओं का प्राथमिक उपचार (First Aid) एवं समय पर बधियाकरण (Castration)", maxMarks: 13, evidence: "केस डायरी व शुल्क पंजी" }
        ]
      },
      {
        name: "खंड-ब: उन्नत पशु प्रबंधन, पशु पोषण एवं आश्रय (Shed) सुधार",
        maxMarks: 25,
        kpis: [
          { id: 4, text: "SHG परिवारों में कम लागत के उन्नत बकरी/कुक्कुट आवास (Raised Shed / Night Shelter)", maxMarks: 8, evidence: "भौतिक सत्यापन व फोटो" },
          { id: 5, text: "संतुलित पशु आहार, मिनरल मिक्सचर, चारा वृक्षारोपण व अजोला उत्पादन प्रोत्साहन", maxMarks: 7, evidence: "SHG/VO रिपोर्ट" },
          { id: 6, text: "गर्भवती व नवजात मेमनों/चूजों की विशेष देखभाल कर पशु मृत्यु दर में कमी लाना", maxMarks: 5, evidence: "गृह भेंट डायरी" },
          { id: 7, text: "उन्नत नस्ल सुधार (प्रजनन हेतु उन्नत बकरा/चूजा उपलब्धता व कृत्रिम गर्भाधान सहयोग)", maxMarks: 5, evidence: "कृत्रिम गर्भाधान/प्रजनन अभिलेख" }
        ]
      },
      {
        name: "खंड-स: पशुपालन आजीविका संवर्धन, विपणन एवं पशु बीमा",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "नवीन SHG परिवारों को बकरीपालन / बैकयार्ड कुक्कुट / डेयरी से जोड़ना", maxMarks: 7, evidence: "आजीविका रजिस्टर" },
          { id: 13, text: "सूकरपालन (Piggery) गतिविधि में कितने नए लोग / परिवार जोड़े गए एवं इकाई विस्तार", maxMarks: 3, evidence: "सूकरपालन लाभार्थी पंजी" },
          { id: 9, text: "उत्पादक समूह (PG) / सामूहिक विपणन (बकरा/अंडा/दूध बिक्री) व वजन आधारित बिक्री", maxMarks: 8, evidence: "विक्रय एवं PG पंजी" },
          { id: 10, text: "पशुधन बीमा आच्छादन एवं CIF / बैंक ऋण से पशु क्रय हेतु पत्रावली तैयारी में सहयोग", maxMarks: 7, evidence: "बीमा पॉलिसी / MCP" }
        ]
      },
      {
        name: "खंड-द: संस्थागत सहभागिता, अभिसरण (Convergence) एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "पशु चिकित्सा विभाग (पशु चिकित्सालय) से समन्वय कर पशु स्वास्थ्य शिविर में सहभागिता", maxMarks: 8, evidence: "पशु चिकित्सक प्रमाणन" },
          { id: 12, text: "SHG व VO की मासिक बैठकों में नियमित उपस्थिति एवं LokOS / आजीविका डेटा प्रविष्टि", maxMarks: 7, evidence: "VO कार्यवाही पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "livestock_families", label: "कुल पशुपालक SHG परिवार", labelEn: "Total Livestock-Rearing SHG Families", type: "number" },
      { key: "vaccinated_animals", label: "माह में कुल टीकाकृत पशु/पक्षी", labelEn: "Total Vaccinated Animals/Birds in Month", type: "number" },
      { key: "dewormed_animals", label: "माह में कुल कृमिनाशित पशु", labelEn: "Total Dewormed Animals in Month", type: "number" },
      { key: "improved_shed_families", label: "उन्नत शेड वाले कुल परिवार", labelEn: "Total Families with Improved Shed", type: "number" },
      { key: "animal_mortality", label: "माह में पशु मृत्यु संख्या", labelEn: "Animal Mortality Count in Month", type: "number" },
      { key: "user_charge_income", label: "पशु सखी की यूजर चार्ज आय (₹)", labelEn: "Pashu Sakhi User Charge Income (₹)", type: "number" }
    ]
  },

  OSF_CRP: {
    code: "OSF_CRP",
    titleHi: "One-Stop Facility (OSF) CRP (Non-Farm) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "One-Stop Facility (OSF-CRP) Business Support Cadre",
    hierarchy: "OSF-CRP → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: उद्यमी परामर्श (Business Counseling) एवं वैधानिक लाइसेंस/पंजीयन सेवाएं",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "OSF केंद्र व फील्ड में गैर-कृषि (Non-Farm) उद्यमियों को व्यवसाय चयन व समस्या समाधान परामर्श", maxMarks: 10, evidence: "OSF विजिटर/परामर्श पंजी" },
          { id: 2, text: "उद्यम पंजीयन (Udyam), FSSAI फूड लाइसेंस, GST, पैन व गुमाश्ता पंजीयन ऑनलाइन पूर्ण कराना", maxMarks: 12, evidence: "पंजीयन प्रमाण पत्र" },
          { id: 3, text: "शासकीय योजनाओं (PMFME, PMEGP, मुद्रा ऋण, मुख्यमंत्री स्वरोजगार) हेतु ऑनलाइन आवेदन सहयोग", maxMarks: 8, evidence: "आवेदन पावती / पोर्टल" }
        ]
      },
      {
        name: "खंड-ब: व्यवसाय योजना (Business Plan / DPR) निर्माण एवं वित्त पोषण सहायता",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "नए स्टार्ट-अप व विस्तारशील उद्यमों हेतु बैंक/CEF योग्य व्यवसाय योजना (DPR / Cashflow) तैयारी", maxMarks: 10, evidence: "DPR फाइल / OSF रिकॉर्ड" },
          { id: 5, text: "सामुदायिक उद्यम निधि (CEF) / CIF स्वीकृति एवं बैंक ऋण (Mudra / CCL) वितरण में समन्वय", maxMarks: 8, evidence: "स्वीकृति पत्र / CLF पंजी" },
          { id: 6, text: "कच्चा माल (Raw Material) व मशीनरी/उपकरण आपूर्तिकर्ताओं से सस्ते दर पर लिंकेज कराना", maxMarks: 6, evidence: "वेंडर लिंकेज रजिस्टर" },
          { id: 7, text: "वित्त पोषित उद्यमों का नियमित फॉलो-अप कर 100% मासिक ऋण किश्त वसूली सुनिश्चित करना", maxMarks: 6, evidence: "CLF ऋण वसूली पंजी" }
        ]
      },
      {
        name: "खंड-स: पैकेजिंग-ब्रांडिंग, अकाउंटिंग सहायता एवं डिजिटल/बाजार लिंकेज",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "उत्पाद की पैकेजिंग, लेबलिंग, बारकोड व गुणवत्ता सुधार हेतु डिज़ाइन/तकनीकी सेवा प्रदान करना", maxMarks: 9, evidence: "उत्पाद सैंपल / फोटो" },
          { id: 9, text: "उद्यमियों को दैनिक बहीखाता (Bookkeeping), लागत गणना व मासिक लाभ-हानि (P&L) तैयार कराना", maxMarks: 8, evidence: "उद्यम P&L विवरण" },
          { id: 10, text: "ई-कॉमर्स (ONDC / GeM / Amazon / Meesho) व बिहान बाजार/हाट से बिक्री लिंकेज कराना", maxMarks: 8, evidence: "विक्रय व ऑनबोर्डिंग पंजी" }
        ]
      },
      {
        name: "खंड-द: OSF सेवा शुल्क (User Fee) राजस्व सृजन, डिजिटल प्रविष्टि एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "OSF की सशुल्क सेवाओं से निर्धारित सेवा शुल्क (User Fee) संग्रहण कर CLF/OSF खाते में जमा करना", maxMarks: 8, evidence: "रसीद बुक व बैंक पासबुक" },
          { id: 12, text: "OSF पोर्टल / LokOS पर मासिक डेटा अपलोड व CLF समीक्षा बैठक में समय पर उपस्थिति", maxMarks: 7, evidence: "पोर्टल / CLF पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "counseled_entrepreneurs", label: "कुल परामर्श प्राप्त उद्यमी", labelEn: "Total Counseled Entrepreneurs", type: "number" },
      { key: "registrations_done", label: "कुल वैधानिक पंजीयन पूर्ण", labelEn: "Total Statutory Registrations Completed", type: "number" },
      { key: "dpr_prepared", label: "तैयार व्यवसाय योजना (DPR)", labelEn: "Business Plans (DPR) Prepared", type: "number" },
      { key: "loan_sanctioned_amt", label: "कुल ऋण स्वीकृति राशि (₹)", labelEn: "Total Loan Sanctioned Amount (₹)", type: "number" },
      { key: "market_linked", label: "ई-मार्केट/बाजार जुड़े उद्यम", labelEn: "E-Market / Market-Linked Enterprises", type: "number" },
      { key: "user_fee_collected", label: "माह में संकलित यूजर फीस (₹)", labelEn: "User Fee Collected in Month (₹)", type: "number" }
    ]
  },

  MED_CRP: {
    code: "MED_CRP",
    titleHi: "Micro Enterprise Development CRP (MED-CRP) मासिक प्रतिवेदन",
    titleEn: "MED-CRP (Non-Farm Micro Enterprise) Monthly Review",
    hierarchy: "MED-CRP → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: उद्यमी चिन्हांकन, उद्यामिता प्रशिक्षण (EDP) एवं व्यवसाय योजना निर्माण",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "SHG परिवारों में गैर-कृषि सूक्ष्म उद्यम (विनिर्माण, प्रसंस्करण, व्यापार व सेवा) हेतु उद्यमी चयन", maxMarks: 10, evidence: "उद्यमी सर्वे पंजी" },
          { id: 2, text: "चिन्हित उद्यमियों को RSETI / संकुल स्तर पर उद्यामिता विकास व कौशल प्रशिक्षण (EDP) दिलाना", maxMarks: 10, evidence: "प्रशिक्षण प्रमाण पत्र" },
          { id: 3, text: "बाजार व्यवहार्यता (Feasibility) आधारित व्यवसाय योजना (Business Plan / DPR) तैयार करना", maxMarks: 10, evidence: "व्यवसाय योजना फाइल" }
        ]
      },
      {
        name: "खंड-ब: पूंजी निवेश (CEF / CIF / बैंक लिंकेज), इकाई स्थापना एवं वसूली",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "सामुदायिक उद्यम निधि (CEF) / CIF के माध्यम से स्वीकृत व्यवसाय योजना पर ऋण वितरण", maxMarks: 9, evidence: "CLF CEF वितरण पंजी" },
          { id: 5, text: "बैंक लिंकेज (मुद्रा ऋण, PMEGP, PMFME, स्टैंड-अप इंडिया) हेतु पत्रावली व ऋण स्वीकृति", maxMarks: 7, evidence: "बैंक स्वीकृति पत्र" },
          { id: 6, text: "नई गैर-कृषि सूक्ष्म उद्यम इकाइयों की भौतिक स्थापना एवं मौजूदा उद्यमों का विस्तार (Scale-up)", maxMarks: 7, evidence: "भौतिक सत्यापन व फोटो" },
          { id: 7, text: "वितरित CEF / उद्यम ऋण की समय पर मासिक किश्त वसूली (100% Repayment) फॉलो-अप", maxMarks: 7, evidence: "CLF ऋण वसूली पंजी" }
        ]
      },
      {
        name: "खंड-स: उद्यम प्रबंधन, वैधानिक पंजीयन एवं बाजार लिंकेज (Market Linkage)",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "उद्यमियों की दैनिक आय-व्यय पुस्तिका (Bookkeeping), लागत निर्धारण व लाभ-हानि लेखन", maxMarks: 9, evidence: "उद्यम रोकड़ बही/P&L" },
          { id: 9, text: "उद्यम पंजीयन (Udyam), FSSAI फूड लाइसेंस, GST या स्थानीय गुमाश्ता पंजीयन पूर्ण कराना", maxMarks: 8, evidence: "पंजीयन प्रमाण पत्र" },
          { id: 10, text: "पैकेजिंग-ब्रांडिंग सुधार व बिहान बाजार / स्थानीय हाट / संस्थागत खरीदारों से बाजार जुड़ाव", maxMarks: 8, evidence: "विक्रय व प्रदर्शनी पंजी" }
        ]
      },
      {
        name: "खंड-द: लखपति दीदी ट्रैकिंग, डिजिटल प्रविष्टि एवं संस्थागत अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "गैर-कृषि उद्यम से ₹1 लाख+ वार्षिक आय अर्जित करने वाली 'लखपति दीदी' उद्यमियों की ट्रैकिंग", maxMarks: 8, evidence: "लखपति दीदी प्रोफाइल" },
          { id: 12, text: "LokOS / उद्यम पोर्टल पर मासिक डेटा अपलोड व CLF/VO समीक्षा बैठकों में उपस्थिति", maxMarks: 7, evidence: "LokOS / CLF पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "active_micro_ent", label: "कुल कार्यरत सूक्ष्म उद्यम", labelEn: "Total Active Micro Enterprises", type: "number" },
      { key: "new_micro_ent", label: "माह में स्थापित नए उद्यम", labelEn: "New Enterprises Established in Month", type: "number" },
      { key: "cef_loan_disbursed", label: "कुल CEF/ऋण वितरण (₹)", labelEn: "Total CEF/Loan Disbursed (₹)", type: "number" },
      { key: "registered_units", label: "Udyam/FSSAI पंजीकृत इकाई", labelEn: "Udyam/FSSAI Registered Units", type: "number" },
      { key: "monthly_turnover", label: "उद्यमों का कुल मासिक टर्नओवर (₹)", labelEn: "Total Monthly Turnover of Enterprises (₹)", type: "number" },
      { key: "lakhpati_didi", label: "लखपति दीदी उद्यमी संख्या", labelEn: "Lakhpati Didi Entrepreneur Count", type: "number" }
    ]
  },

  KRISHI_UDYOG_SAKHI: {
    code: "KRISHI_UDYOG_SAKHI",
    titleHi: "कृषि उद्योग सखी (Producer Group Cadre) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Krishi Udyog Sakhi (Producer Group) Monthly Review",
    hierarchy: "Krishi Udyog Sakhi → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: उत्पादक समूह (PG) गठन, शासन एवं पूंजी निर्माण",
        maxMarks: 25,
        kpis: [
          { id: 1, text: "आवंटित उत्पादक समूहों (PG) की मासिक कार्यकारिणी बैठक एवं वार्षिक कार्ययोजना समीक्षा", maxMarks: 9, evidence: "PG कार्यवाही पंजी" },
          { id: 2, text: "पात्र SHG उत्पादक दीदियों को PG से जोड़ना व शत-प्रतिशत सदस्यता व शेयर पूंजी संग्रहण", maxMarks: 8, evidence: "शेयर पूंजी रसीद/पंजी" },
          { id: 3, text: "PG को कार्यशील पूंजी (Working Capital / CIF / PG निधि) स्वीकृति एवं सदुपयोग सुनिश्चित करना", maxMarks: 8, evidence: "CLF निधि स्वीकृति पत्र" }
        ]
      },
      {
        name: "खंड-ब: सामूहिक आदान आपूर्ति (Input Aggregation) एवं मूल्य संवर्धन (Value Addition)",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "PG सदस्यों हेतु गुणवत्तापूर्ण बीज, जैविक खाद, पैकेजिंग सामग्री व पशु आहार का सामूहिक क्रय", maxMarks: 8, evidence: "सामूहिक क्रय बिल/पंजी" },
          { id: 5, text: "उत्पाद की सफाई, छंटाई (Sorting), ग्रेडिंग, प्रसंस्करण एवं ब्रांडिंग-पैकेजिंग कार्य", maxMarks: 8, evidence: "प्रसंस्करण लॉगबुक" },
          { id: 6, text: "सामान्य सुविधा केंद्र (CFC / Collection Center) या प्रसंस्करण मशीनरी का नियमित संचालन", maxMarks: 7, evidence: "CFC संचालन पंजी" },
          { id: 7, text: "गुणवत्ता मानक (FSSAI / Agmark / जैविक प्रमाणीकरण) एवं उत्पादन लागत गणना में सहयोग", maxMarks: 7, evidence: "गुणवत्ता जांच रिकॉर्ड" }
        ]
      },
      {
        name: "खंड-स: सामूहिक विपणन (Collective Marketing), बाजार लिंकेज एवं FPO जुड़ाव",
        maxMarks: 30,
        kpis: [
          { id: 8, text: "PG के माध्यम से कृषि/उद्यानिकी/वनोपज/पशुधन उपज का एकत्रीकरण एवं सामूहिक बिक्री", maxMarks: 12, evidence: "विक्रय रजिस्टर व बिल" },
          { id: 9, text: "क्रेता-विक्रेता अनुबंध (Buy-back), स्थानीय मंडी, संस्थागत खरीदार व बिहान बाजार से जुड़ाव", maxMarks: 10, evidence: "खरीदार अनुबंध / रसीद" },
          { id: 10, text: "उत्पादक समूहों (PG) को किसान उत्पादक संगठन (FPO) से जोड़ना एवं सदस्यों को समय पर भुगतान", maxMarks: 8, evidence: "सदस्य भुगतान वाउचर" }
        ]
      },
      {
        name: "खंड-द: वित्तीय बहीखाता, डिजिटल प्रविष्टि (LokOS) एवं संस्थागत अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "PG स्तर पर रोकड़ बही, स्टॉक पंजी, विक्रय पंजी व सदस्य पासबुक का मासिक अद्यतनीकरण", maxMarks: 8, evidence: "PG लेजर व पासबुक" },
          { id: 12, text: "LokOS / PG पोर्टल पर मासिक कारोबार प्रविष्टि एवं CLF समीक्षा बैठक में समय पर उपस्थिति", maxMarks: 7, evidence: "LokOS / CLF पंजी", defaultTarget: "1" }
        ]
      }
    ],
    sectionEFields: [
      { key: "active_pg_members", label: "कुल सक्रिय PG सदस्य संख्या", labelEn: "Total Active PG Members", type: "number" },
      { key: "share_capital_amt", label: "कुल शेयर पूंजी संकलन (₹)", labelEn: "Total Share Capital Collected (₹)", type: "number" },
      { key: "collective_input_amt", label: "माह में सामूहिक आदान क्रय (₹)", labelEn: "Collective Input Purchase in Month (₹)", type: "number" },
      { key: "collective_sale_qtl", label: "माह में सामूहिक उपज बिक्री (क्विं.)", labelEn: "Collective Produce Sale in Month (Qtl.)", type: "number" },
      { key: "sales_turnover_amt", label: "माह का कुल बिक्री टर्नओवर (₹)", labelEn: "Total Monthly Sales Turnover (₹)", type: "number" },
      { key: "pg_net_profit", label: "PG का शुद्ध लाभ / बचत (₹)", labelEn: "PG Net Profit / Savings (₹)", type: "number" }
    ]
  },

  KRISHI_SAKHI: {
    code: "KRISHI_SAKHI",
    titleHi: "कृषि सखी (Krishi Sakhi - Agro-Ecological) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Krishi Sakhi (Agro-Ecological Cadre) Monthly Review",
    hierarchy: "Krishi Sakhi → VO → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: उन्नत एवं प्राकृतिक खेती (Agro-Ecological Practices) विस्तार",
        maxMarks: 35,
        kpis: [
          { id: 1, text: "बीजोपचार (बीजामृत/जैविक), कतार बोनी, श्री-विधि (SRI) व अंतरवर्तीय फसल अपनाने वाले कृषक", maxMarks: 12, evidence: "फसल प्रदर्शन पंजी" },
          { id: 2, text: "प्राकृतिक व जैविक खेती (Non-Pesticide Management - NPM) अंतर्गत आच्छादित परिवार व रकबा", maxMarks: 12, evidence: "खेत सत्यापन व फोटो" },
          { id: 3, text: "नगदी फसल (सब्जी, दलहन, तिलहन, श्रीअन्न/रागी-कोदो व फलदार वृक्षारोपण) विस्तार", maxMarks: 8, evidence: "आजीविका रजिस्टर" },
          { id: 13, text: "मशरूम खेती (Mushroom Farming) इकाई स्थापना, स्पॉन/बैग उत्पादन एवं विपणन विस्तार", maxMarks: 3, evidence: "मशरूम उत्पादन पंजी व फोटो" }
        ]
      },
      {
        name: "खंड-ब: किसान पाठशाला (FFS), मृदा स्वास्थ्य एवं स्थानीय जैविक आदान निर्माण",
        maxMarks: 25,
        kpis: [
          { id: 4, text: "ग्राम स्तर पर किसान पाठशाला (Farmer Field School) / प्रदर्शन प्लॉट (CRP-AE) का आयोजन", maxMarks: 8, evidence: "FFS उपस्थिति पंजी" },
          { id: 5, text: "घरेलू जैविक खाद व कीटनाशक (केंचुआ खाद/वर्मीकम्पोस्ट, जीवामृत, नीमास्त्र, दशपर्णी) निर्माण", maxMarks: 7, evidence: "भौतिक निरीक्षण" },
          { id: 6, text: "मृदा स्वास्थ्य कार्ड (Soil Health Card) हेतु मिट्टी नमूना संग्रहण व संतुलित उर्वरक सलाह", maxMarks: 5, evidence: "कृषि विभाग रसीद" },
          { id: 7, text: "स्वदेशी/उन्नत बीज संरक्षण (Seed Bank) व सामुदायिक नर्सरी प्रबंधन में सहयोग", maxMarks: 5, evidence: "बीज पंजी / फोटो" }
        ]
      },
      {
        name: "खंड-स: उत्पादक समूह (PG), कस्टम हायरिंग सेंटर (CHC) एवं सामूहिक विपणन",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "कस्टम हायरिंग सेंटर (CHC) / टूल बैंक से आधुनिक कृषि यंत्र किराये पर उपलब्ध कराना", maxMarks: 8, evidence: "CHC लॉगबुक व रसीद" },
          { id: 9, text: "उत्पादक समूह (PG) / किसान उत्पादक संगठन (FPO) के माध्यम से उपज का सामूहिक विपणन", maxMarks: 9, evidence: "विक्रय व PG पंजी" },
          { id: 10, text: "कृषि आजीविका हेतु CIF / बैंक ऋण (KCC/CCL) पत्रावली व फसल बीमा आच्छादन", maxMarks: 8, evidence: "MCP / बीमा रसीद" }
        ]
      },
      {
        name: "खंड-द: संस्थागत सहभागिता, अंतर-विभागीय अभिसरण (Convergence) एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "कृषि, उद्यानिकी विभाग व कृषि विज्ञान केंद्र (KVK) से समन्वय कर सरकारी योजनाओं का लाभ", maxMarks: 8, evidence: "अभिसरण सूची" },
          { id: 12, text: "SHG व VO की मासिक बैठकों में नियमित उपस्थिति एवं LokOS / आजीविका डेटा प्रविष्टि", maxMarks: 7, evidence: "VO कार्यवाही पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "farmer_shg_families", label: "कुल कृषक SHG परिवार", labelEn: "Total Farmer SHG Families", type: "number" },
      { key: "natural_farming_acres", label: "प्राकृतिक खेती रकबा (एकड़)", labelEn: "Natural Farming Area (Acres)", type: "number" },
      { key: "active_vermi_units", label: "सक्रिय वर्मी/जैविक इकाई", labelEn: "Active Vermi / Organic Units", type: "number" },
      { key: "chc_machine_users", label: "CHC यंत्र उपयोगकर्ता कृषक", labelEn: "CHC Machinery User Farmers", type: "number" },
      { key: "pg_collective_sale_qtl", label: "PG से सामूहिक बिक्री (क्विंटल)", labelEn: "Collective Sale via PG (Quintals)", type: "number" },
      { key: "crop_insurance_kcc", label: "फसल बीमा / KCC लाभार्थी", labelEn: "Crop Insurance / KCC Beneficiaries", type: "number" }
    ]
  },

  IFC_CADRE: {
    code: "IFC_CADRE",
    titleHi: "Integrated Farming Cluster (IFC) कैडर मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "IFC Cadre (Multi-Enterprise Farming) Monthly Review",
    hierarchy: "IFC-CRP → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: एकीकृत कृषि प्रणाली (Multi-Enterprise Farming Model) विस्तार",
        maxMarks: 35,
        kpis: [
          { id: 1, text: "लक्षित SHG परिवारों को 2 या अधिक आजीविका घटकों (कृषि + उद्यानिकी + पशुपालन/मत्स्य) से जोड़ना", maxMarks: 13, evidence: "IFC लाभार्थी सर्वे पंजी" },
          { id: 2, text: "उन्नत फसल पद्धति (सब्जी, दलहन, तिलहन, श्रीअन्न, फलदार बगीचा) व प्राकृतिक खेती विस्तार", maxMarks: 11, evidence: "खेत सत्यापन व फोटो" },
          { id: 3, text: "पशुधन एवं मत्स्य घटक (बकरीपालन, बैकयार्ड कुक्कुट, सूकरपालन, डेयरी/मत्स्य) इकाई स्थापना", maxMarks: 11, evidence: "VO आजीविका रिपोर्ट" }
        ]
      },
      {
        name: "खंड-ब: आजीविका सेवा केंद्र (ASC), कस्टम हायरिंग सेंटर (CHC) एवं उत्पादक समूह (PG)",
        maxMarks: 25,
        kpis: [
          { id: 4, text: "आजीविका सेवा केंद्र (Agri-Nutri / Input Shop) से गुणवत्तापूर्ण बीज, जैविक खाद व आदान आपूर्ति", maxMarks: 7, evidence: "ASC विक्रय रजिस्टर" },
          { id: 5, text: "कस्टम हायरिंग सेंटर (CHC) के कृषि यंत्रों (रोटावेटर, स्प्रेयर, थ्रेशर आदि) का नियमित संचालन", maxMarks: 6, evidence: "CHC लॉगबुक व रसीद" },
          { id: 6, text: "उत्पादक समूह (PG) की मासिक बैठक, शेयर पूंजी संग्रहण एवं उपज का सामूहिक विपणन", maxMarks: 7, evidence: "PG कार्यवाही व बिक्री" },
          { id: 7, text: "ग्राम स्तर पर किसान पाठशाला (FFS) व डेमो प्लॉट के माध्यम से कृषक क्षमतावर्धन", maxMarks: 5, evidence: "FFS उपस्थिति पंजी" }
        ]
      },
      {
        name: "खंड-स: वित्तीय समावेशन, IFC निधि उपयोग एवं लखपति दीदी संवर्धन",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "IFC / CIF / VRF / बैंक ऋण (CCL/KCC) हेतु आजीविका निवेश योजना (LIP) व पत्रावली तैयारी", maxMarks: 9, evidence: "LIP व बैंक स्वीकृति" },
          { id: 9, text: "वितरित आजीविका ऋण की समय पर किश्त वसूली (100% Repayment) हेतु नियमित फॉलो-अप", maxMarks: 8, evidence: "VO/CLF ऋण पंजी" },
          { id: 10, text: "लखपति दीदी पहल अंतर्गत परिवारवार वार्षिक आय वृद्धि ट्रैकिंग (₹1 लाख+ लक्ष्य)", maxMarks: 8, evidence: "लखपति दीदी प्रोफाइल" }
        ]
      },
      {
        name: "खंड-द: अंतर-विभागीय अभिसरण (Convergence), डिजिटल प्रविष्टि एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "मनरेगा (डबरी, भूमि सुधार, शेड), कृषि, उद्यानिकी व पशुपालन विभाग से अभिसरण स्वीकृति", maxMarks: 8, evidence: "अभिसरण पत्रावली" },
          { id: 12, text: "LokOS / आजीविका पोर्टल पर मासिक प्रविष्टि व CLF/VO समीक्षा बैठकों में नियमित उपस्थिति", maxMarks: 7, evidence: "LokOS / CLF पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "targeted_ifc_families", label: "कुल लक्षित IFC परिवार", labelEn: "Total Targeted IFC Families", type: "number" },
      { key: "two_plus_components", label: "2+ घटक अपनाने वाले परिवार", labelEn: "Families Adopting 2+ Components", type: "number" },
      { key: "active_chc_asc", label: "सक्रिय CHC / ASC केंद्र", labelEn: "Active CHC / ASC Centers", type: "number" },
      { key: "chc_asc_income", label: "माह में CHC/ASC आय (₹)", labelEn: "Monthly CHC / ASC Income (₹)", type: "number" },
      { key: "pg_collective_sales", label: "PG सामूहिक बिक्री (₹)", labelEn: "PG Collective Sales (₹)", type: "number" },
      { key: "convergence_works", label: "अभिसरण से स्वीकृत कार्य", labelEn: "Works Approved via Convergence", type: "number" }
    ]
  },

  GENDER_BRP: {
    code: "GENDER_BRP",
    titleHi: "जेंडर BRP (Gender Block Resource Person) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Gender BRP Monthly Progress & SAC Review",
    hierarchy: "Gender BRP → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: संस्थागत जेंडर संरचना (SAC / Gender Forum) एवं क्षमतावर्धन",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "आवंटित ग्राम संगठनों (VO) की सामाजिक कार्य समिति (SAC) की मासिक बैठक व समीक्षा", maxMarks: 10, evidence: "VO SAC कार्यवाही पंजी" },
          { id: 2, text: "संकुल स्तरीय जेंडर फोरम (Gender Forum) की मासिक बैठक एवं जेंडर बिंदु सखी प्रशिक्षण", maxMarks: 10, evidence: "CLF जेंडर फोरम पंजी" },
          { id: 3, text: "SHG/ग्राम स्तर पर जेंडर संवेदनशीलता (नई चेतना / कुरीति उन्मूलन / बाल विवाह रोकथाम) अभियान", maxMarks: 10, evidence: "फोटो व उपस्थिति पंजी" }
        ]
      },
      {
        name: "खंड-ब: लैंगिक हिंसा निवारण (GBV Prevention), परामर्श एवं प्रकरण समाधान",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "संकुल/VO में चिन्हित जेंडर हिंसा/प्रताड़ना प्रकरणों की पहचान एवं पंजीकरण (Case Registry)", maxMarks: 8, evidence: "गोपनीय केस रजिस्टर" },
          { id: 5, text: "सामुदायिक स्तर (VO SAC / जेंडर फोरम) पर परामर्श द्वारा निवारित प्रकरणों की संख्या", maxMarks: 8, evidence: "समाधान सहमति पत्र" },
          { id: 6, text: "गंभीर प्रकरणों का वन स्टॉप सेंटर (सखी केंद्र), महिला थाना, DLSA या चाइल्डलाइन को रेफरल", maxMarks: 7, evidence: "रेफरल पावती व फॉलो-अप" },
          { id: 7, text: "निवारित एवं रेफरल प्रकरणों के पीड़ितों का नियमित मासिक गृह भेंट फॉलो-अप व पुनर्वास", maxMarks: 7, evidence: "फॉलो-अप डायरी" }
        ]
      },
      {
        name: "खंड-स: महिला अधिकार, संपत्ति स्वामित्व एवं आर्थिक सशक्तिकरण",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "महिलाओं के नाम भूमि/आवास पट्टा (संयुक्त स्वामित्व) व वनाधिकार (FRA) दावा हेतु सहयोग", maxMarks: 9, evidence: "राजस्व/ग्राम सभा सूची" },
          { id: 9, text: "एकल महिला, परित्यक्ता, विधवा व दिव्यांग महिलाओं को SHG एवं लखपति दीदी पहल से जोड़ना", maxMarks: 8, evidence: "सामाजिक समावेशन सूची" },
          { id: 10, text: "संकुल क्षेत्र में जेंडर-आधारित उद्यम / कार्यस्थल सुरक्षा एवं महिला श्रम सहभागिता बढ़ावा", maxMarks: 8, evidence: "CLF आजीविका रिपोर्ट" }
        ]
      },
      {
        name: "खंड-द: अंतर-विभागीय अभिसरण (Convergence), डिजिटल प्रविष्टि एवं अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "महिला एवं बाल विकास, पुलिस, विधिक सेवा (DLSA) व पंचायत विभाग से अभिसरण लाभ", maxMarks: 8, evidence: "अभिसरण प्रमाणन" },
          { id: 12, text: "LokOS / जेंडर पोर्टल पर मासिक डेटा अपलोड एवं CLF समीक्षा बैठक में समय पर उपस्थिति", maxMarks: 7, evidence: "LokOS / CLF पंजी", defaultTarget: "1" }
        ]
      }
    ],
    sectionEFields: [
      { key: "active_vo_sac", label: "सक्रिय VO SAC की संख्या", labelEn: "Number of Active VO SACs", type: "number" },
      { key: "cases_registered", label: "माह में दर्ज कुल जेंडर प्रकरण", labelEn: "Total Gender Cases Registered in Month", type: "number" },
      { key: "cases_resolved_community", label: "समुदाय स्तर पर निवारित प्रकरण", labelEn: "Cases Resolved at Community Level", type: "number" },
      { key: "cases_referred", label: "सखी केंद्र / पुलिस रेफरल प्रकरण", labelEn: "Cases Referred to Sakhi Center / Police", type: "number" },
      { key: "cases_pending", label: "लंबित (Pending) प्रकरण संख्या", labelEn: "Pending Cases Count", type: "number" },
      { key: "scheme_beneficiaries", label: "शासकीय योजना लाभान्वित महिलाएं", labelEn: "Women Benefited from Govt Schemes", type: "number" }
    ]
  },

  FLCRP: {
    code: "FLCRP",
    titleHi: "FLCRP (वित्तीय साक्षरता कैडर) मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Financial Literacy CRP (FLCRP) Monthly Review",
    hierarchy: "FLCRP → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: वित्तीय साक्षरता प्रशिक्षण, घरेलू बजट एवं बचत आदत संवर्धन",
        maxMarks: 30,
        kpis: [
          { id: 1, text: "SHG व ग्राम स्तर पर वित्तीय साक्षरता (FL) प्रशिक्षण सत्र एवं घरेलू आय-व्यय बजट कार्यशाला", maxMarks: 12, evidence: "प्रशिक्षण उपस्थिति पंजी" },
          { id: 2, text: "छूटे हुए पात्र SHG सदस्यों व परिवारों के व्यक्तिगत बचत बैंक खाते (PMJDY) खुलवाना", maxMarks: 9, evidence: "खाता खोलने की सूची" },
          { id: 3, text: "अनौपचारिक/महंगे साहूकारी ऋण से मुक्ति हेतु समूह व बैंक ऋण के लाभ पर परामर्श अभियान", maxMarks: 9, evidence: "SHG कार्यवाही पंजी" }
        ]
      },
      {
        name: "खंड-ब: सामाजिक सुरक्षा बीमा (PMJJBY / PMSBY), अटल पेंशन (APY) एवं दावा निपटान",
        maxMarks: 30,
        kpis: [
          { id: 4, text: "प्रधानमंत्री सुरक्षा बीमा योजना (PMSBY - ₹20) में पात्र सदस्यों व परिवारों का नया नामांकन", maxMarks: 8, evidence: "बीमा रसीद / बैंक सूची" },
          { id: 5, text: "प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY - ₹436) में पात्र सदस्यों का नया नामांकन", maxMarks: 8, evidence: "बीमा रसीद / बैंक सूची" },
          { id: 6, text: "अटल पेंशन योजना (APY) एवं सुकन्या समृद्धि योजना से पात्र परिवारों को जोड़ना", maxMarks: 7, evidence: "PRAN / पासबुक प्रति" },
          { id: 7, text: "मृत्यु/दुर्घटना होने पर लंबित बीमा दावों (Insurance Claim) का दस्तावेज तैयार कर निपटान कराना", maxMarks: 7, evidence: "क्लेम सेटलमेंट रिकॉर्ड" }
        ]
      },
      {
        name: "खंड-स: डिजिटल बैंकिंग साक्षरता, साइबर सुरक्षा एवं ऋण अनुशासन",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "डिजिटल लेनदेन (UPI, BHIM, AePS, BC सखी सेवा) उपयोग हेतु ग्रामीण महिलाओं को प्रशिक्षित करना", maxMarks: 9, evidence: "डिजिटल साक्षरता सूची" },
          { id: 9, text: "साइबर धोखाधड़ी (OTP/फर्जी कॉल) से बचाव जागरूकता एवं निष्क्रिय बैंक खातों का पुनः सक्रियण (KYC)", maxMarks: 8, evidence: "e-KYC / जागरूकता पंजी" },
          { id: 10, text: "बैंक लिंकेज (CCL) व CIF ऋण की समय पर किश्त वापसी एवं अच्छे क्रेडिट स्कोर (CIBIL) पर मार्गदर्शन", maxMarks: 8, evidence: "VO FI उप-समिति पंजी" }
        ]
      },
      {
        name: "खंड-द: डिजिटल डेटा प्रविष्टि (LokOS / FI पोर्टल) एवं संस्थागत अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "LokOS ऐप / FI ट्रैकर पर सदस्यों के बीमा व बैंक खाता विवरण की शत-प्रतिशत प्रविष्टि", maxMarks: 8, evidence: "LokOS डैशबोर्ड" },
          { id: 12, text: "CLF की मासिक समीक्षा बैठक व बैंक सखी समन्वय बैठक में समय पर उपस्थिति", maxMarks: 7, evidence: "CLF कार्यवाही पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "fl_beneficiaries", label: "कुल FL प्रशिक्षण लाभार्थी", labelEn: "Total FL Training Beneficiaries", type: "number" },
      { key: "new_pmsby", label: "माह में नए PMSBY नामांकन", labelEn: "New PMSBY Enrollments in Month", type: "number" },
      { key: "new_pmjjby", label: "माह में नए PMJJBY नामांकन", labelEn: "New PMJJBY Enrollments in Month", type: "number" },
      { key: "new_apy", label: "माह में नए APY नामांकन", labelEn: "New APY Enrollments in Month", type: "number" },
      { key: "claims_settled", label: "निवारित बीमा दावे (Claims)", labelEn: "Insurance Claims Settled", type: "number" },
      { key: "digital_enabled", label: "डिजिटल लेनदेन सक्षम सदस्य", labelEn: "Digital Transaction Enabled Members", type: "number" }
    ]
  },

  BANK_MITRA: {
    code: "BANK_MITRA",
    titleHi: "बैंक मित्र / बैंक सखी मासिक कार्य प्रगति प्रतिवेदन",
    titleEn: "Bank Mitra / Bank Sakhi (FI Cadre) Monthly Review",
    hierarchy: "Bank Mitra → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: बचत खाता खोलना, लेनदेन सहायता एवं बैंक शाखा समन्वय",
        maxMarks: 25,
        kpis: [
          { id: 1, text: "नवगठित एवं छूटे हुए SHG / VO / PG के बचत बैंक खाते खोलना व पासबुक उपलब्ध कराना", maxMarks: 9, evidence: "बैंक पासबुक प्रति" },
          { id: 2, text: "SHG सदस्यों को बैंक शाखा में जमा-निकासी वाउचर भरने, केवाईसी (KYC) व चेक क्लियरेंस सहयोग", maxMarks: 8, evidence: "बैंक मित्र सेवा पंजी" },
          { id: 3, text: "शाखा प्रबंधक एवं ग्राम संगठनों के मध्य मासिक बैंक-समूह समन्वय बैठक (CBRM) आयोजन", maxMarks: 8, evidence: "CBRM कार्यवाही पंजी" }
        ]
      },
      {
        name: "खंड-ब: बैंक लिंकेज (CCL - प्रथम/द्वितीय/तृतीय डोज) एवं उद्यम ऋण वितरण",
        maxMarks: 35,
        kpis: [
          { id: 4, text: "पात्र SHG की बैंक लिंकेज (CCL) व नवीनीकरण (Enhancement) पत्रावली तैयार कर बैंक में जमा करना", maxMarks: 10, evidence: "बैंक पावती रजिस्टर" },
          { id: 5, text: "बैंक शाखा से समन्वय कर जमा की गई CCL की स्वीकृति (Sanction) सुनिश्चित करना", maxMarks: 10, evidence: "स्वीकृति पत्र / पोर्टल" },
          { id: 6, text: "स्वीकृत CCL खातों से प्रथम निकासी (Disbursement) एवं कार्यशील पूंजी उपयोग सुनिश्चित करना", maxMarks: 8, evidence: "बैंक स्टेटमेंट / पासबुक" },
          { id: 7, text: "लखपति दीदी / उद्यमी सदस्यों को व्यक्तिगत उद्यम ऋण (मुद्रा / PMFME / KCC) दिलाने में सहयोग", maxMarks: 7, evidence: "व्यक्तिगत ऋण सूची" }
        ]
      },
      {
        name: "खंड-स: समय पर ऋण वापसी, अतिदेय (Overdue) वसूली एवं NPA नियंत्रण",
        maxMarks: 25,
        kpis: [
          { id: 8, text: "बैंक लिंकेज (CCL) प्राप्त समस्त सक्रिय SHG की मासिक ऋण किश्त जमा कराना (95%+ वसूली)", maxMarks: 10, evidence: "बैंक ऋण वसूली शीट" },
          { id: 9, text: "अतिदेय (Overdue) एवं संभावित NPA वाले SHG का ग्राम संगठन (VO) के साथ गृह भेंट फॉलो-अप", maxMarks: 8, evidence: "डिफॉल्टर ट्रैकिंग पंजी" },
          { id: 10, text: "NPA हो चुके समूह खातों का समझौता / नियमितीकरण (Upgradation) कर पुनः सक्रिय कराना", maxMarks: 7, evidence: "बैंक शाखा प्रमाणन" }
        ]
      },
      {
        name: "खंड-द: डिजिटल डेटा प्रविष्टि (LokOS / बैंक लिंकेज पोर्टल) एवं संस्थागत अनुपालन",
        maxMarks: 15,
        kpis: [
          { id: 11, text: "LokOS ऐप एवं NRLM बैंक लिंकेज पोर्टल पर नए खाते, स्वीकृति व वितरण की शत-प्रतिशत प्रविष्टि", maxMarks: 8, evidence: "LokOS / BL पोर्टल" },
          { id: 12, text: "CLF की मासिक समीक्षा बैठक व BMMU बैंकर्स बैठक में समय पर उपस्थिति", maxMarks: 7, evidence: "CLF कार्यवाही पंजी", defaultTarget: "2" }
        ]
      }
    ],
    sectionEFields: [
      { key: "new_savings_accounts", label: "माह में खुले नए बचत खाते", labelEn: "New Savings Accounts Opened in Month", type: "number" },
      { key: "ccl_submitted", label: "माह में जमा CCL पत्रावली", labelEn: "CCL Files Submitted in Month", type: "number" },
      { key: "ccl_sanctioned", label: "माह में स्वीकृत CCL संख्या", labelEn: "CCL Sanctioned Count in Month", type: "number" },
      { key: "loan_disbursed_amt", label: "माह में कुल ऋण वितरण (₹)", type: "number" },
      { key: "bank_repayment_pct", label: "वर्तमान बैंक ऋण वापसी (%)", labelEn: "Current Bank Loan Repayment (%)", type: "number" },
      { key: "remaining_npa", label: "कुल शेष NPA खाता संख्या", labelEn: "Total Remaining NPA Accounts", type: "number" }
    ]
  },

  ACTIVE_WOMEN: {
    code: "ACTIVE_WOMEN",
    titleHi: "सक्रिय महिला (Active Women - AW) मासिक प्रतिवेदन एवं VO समीक्षा",
    titleEn: "Active Women (AW) Monthly Progress & VO Review",
    hierarchy: "Active Women → VO → CLF → BMMU → DMMU",
    hasScoring: true,
    sections: [
      {
        name: "खंड-अ: सामाजिक समावेशन (Social Inclusion), समूह गठन एवं पुनर्जीवन",
        maxMarks: 25,
        kpis: [
          { id: 1, text: "छूटे हुए पात्र गरीब परिवारों की पहचान कर नए SHG में जुड़ाव", maxMarks: 10, evidence: "सदस्य सूची" },
          { id: 2, text: "छूटे हुए पात्र जनजातीय (PVTG) परिवारों की पहचान कर नए SHG में जुड़ाव", maxMarks: 10, evidence: "PIP सदस्य सूची" },
          { id: 3, text: "नवीन SHG का गठन अथवा निष्क्रिय/कमजोर (Grade C/D) समूहों का पुनर्जीवन", maxMarks: 8, evidence: "समूह गठन प्रस्ताव" },
          { id: 4, text: "समस्त पात्र SHG को ग्राम संगठन (VO) की सदस्यता दिलाना व शेयर पूंजी जमा कराना", maxMarks: 7, evidence: "VO सदस्यता पंजी" }
        ]
      },
      {
        name: "खंड-ब: संस्थागत सुदृढ़ीकरण एवं पंचसूत्र अनुपालन (Institutional Strengthening)",
        maxMarks: 30,
        kpis: [
          { id: 5, text: "आवंटित SHG की साप्ताहिक/मासिक बैठकों में नियमित उपस्थिति एवं पंचसूत्र पालन", maxMarks: 10, evidence: "SHG बैठक पंजी" },
          { id: 6, text: "SHG की मूल पुस्तिकाओं (कार्यवाही, बचत, ऋण व रोकड़ बही) के लेखन में सहयोग", maxMarks: 8, evidence: "RBK / SHG पुस्तिका" },
          { id: 7, text: "समूह पदाधिकारियों (अध्यक्ष/सचिव/कोषाध्यक्ष) का क्षमतावर्धन व नेतृत्व बदलाव", maxMarks: 6, evidence: "प्रशिक्षण रिपोर्ट" },
          { id: 8, text: "ग्राम संगठन (VO) की मासिक कार्यकारिणी व उप-समिति बैठकों में सक्रिय भागीदारी", maxMarks: 6, evidence: "VO कार्यवाही पंजी", defaultTarget: "2" }
        ]
      },
      {
        name: "खंड-स: वित्तीय समावेशन, ऋण वसूली एवं डिजिटल प्रगति",
        maxMarks: 25,
        kpis: [
          { id: 9, text: "पात्र SHG के बैंक खाता खुलवाने, RF/CIF मांग पत्र (MCP) व बैंक लिंकेज (CCL) तैयारी", maxMarks: 9, evidence: "MCP व बैंक फाइल" },
          { id: 10, text: "CIF / VRF / CCL ऋण की समय पर किश्त वसूली (100% Repayment) हेतु फॉलो-अप", maxMarks: 9, evidence: "VO ऋण वसूली पंजी" },
          { id: 11, text: "LokOS ऐप पर समूह/सदस्य प्रोफाइल अद्यतन व बीमा (PMJJBY/PMSBY) आच्छादन", maxMarks: 7, evidence: "LokOS / बीमा रसीद" }
        ]
      },
      {
        name: "खंड-द: आजीविका संवर्धन, ग्राम सभा अभिसरण एवं अनुपालन",
        maxMarks: 20,
        kpis: [
          { id: 12, text: "लखपति दीदी पहल अंतर्गत SHG परिवारों को कृषि/पशुपालन/गैर-कृषि आजीविका से जोड़ना", maxMarks: 10, evidence: "आजीविका रजिस्टर" },
          { id: 13, text: "ग्राम सभा/मनरेगा/आवास/पेंशन योजना अभिसरण एवं समय पर VO को रिपोर्ट प्रस्तुति", maxMarks: 10, evidence: "अभिसरण व VO पंजी" }
        ]
      }
    ],
    sectionEFields: [
      { key: "active_shg_families", label: "कुल सक्रिय SHG परिवार", labelEn: "Total Active SHG Families", type: "number" },
      { key: "new_families_joined", label: "माह में जुड़े नए परिवार", labelEn: "New Families Joined in Month", type: "number" },
      { key: "panchsutra_shg_pct", label: "पंचसूत्र पालक SHG (%)", labelEn: "Panchsutra Compliant SHGs (%)", type: "number" },
      { key: "cif_ccl_recovery_pct", label: "CIF/CCL ऋण वसूली (%)", labelEn: "CIF/CCL Loan Recovery (%)", type: "number" },
      { key: "livelihood_families", label: "आजीविका से जुड़े परिवार", labelEn: "Families Linked to Livelihoods", type: "number" },
      { key: "insured_members", label: "बीमा आच्छादित सदस्य", labelEn: "Insurance Covered Members", type: "number" }
    ]
  }
};


const BLOCK_LABELS = {
  "अंबिकापुर (Ambikapur)": {
    "hi": "अंबिकापुर",
    "en": "Ambikapur"
  },
  "लखनपुर (Lakhanpur)": {
    "hi": "लखनपुर",
    "en": "Lakhanpur"
  },
  "उदयपुर (Udaipur)": {
    "hi": "उदयपुर",
    "en": "Udaipur"
  },
  "लुण्ड्रा (Lundra)": {
    "hi": "लुण्ड्रा",
    "en": "Lundra"
  },
  "बतौली (Batouli)": {
    "hi": "बतौली",
    "en": "Batouli"
  },
  "सीतापुर (Sitapur)": {
    "hi": "सीतापुर",
    "en": "Sitapur"
  },
  "मैनपाट (Mainpat)": {
    "hi": "मैनपाट",
    "en": "Mainpat"
  },
  "अन्य / विशेष संकुल": {
    "hi": "अन्य / विशेष संकुल",
    "en": "Other / Special Cluster"
  }
};

const HI_TO_EN_DICTIONARY = {
  "01 बैठक": "01 Meeting",
  "10 तारीख तक": "By 10th of Month",
  "2+ घटक अपनाने वाले परिवार": "Families Adopting 2+ Components",
  "ASC विक्रय रजिस्टर": "ASC Sales Register",
  "AWW/ANM सत्यापन": "AWW/ANM Verification",
  "CBRM कार्यवाही पंजी": "CBRM Proceedings Register",
  "CEF ऋण वसूली दर (%)": "CEF Loan Repayment Rate (%)",
  "CFC संचालन पंजी": "CFC Operations Register",
  "CHC यंत्र उपयोगकर्ता कृषक": "CHC Machinery User Farmers",
  "CHC लॉगबुक व रसीद": "CHC Logbook & Receipt",
  "CIF / VRF / CCL ऋण की समय पर किश्त वसूली (100% Repayment) हेतु फॉलो-अप": "Follow-up for timely installment repayment (100% Repayment) of CIF / VRF / CCL loans",
  "CIF वाउचर व पासबुक": "CIF Voucher & Passbook",
  "CIF/CCL ऋण वसूली (%)": "CIF/CCL Loan Recovery (%)",
  "CLF CEF वसूली पंजी": "CLF CEF Recovery Register",
  "CLF CEF वितरण पंजी": "CLF CEF Disbursement Register",
  "CLF आजीविका रिपोर्ट": "CLF Livelihood Report",
  "CLF ऋण वसूली पंजी": "CLF Loan Recovery Register",
  "CLF कार्यवाही पंजी": "CLF Proceedings Register",
  "CLF की मासिक बैठक में समय पर उपस्थिति व पिछले माह की त्रुटियों का निराकरण": "Timely attendance in monthly CLF meeting and rectification of previous month's discrepancies",
  "CLF की मासिक समीक्षा बैठक व BMMU बैंकर्स बैठक में समय पर उपस्थिति": "Timely attendance in monthly CLF review meeting and BMMU bankers' meeting",
  "CLF की मासिक समीक्षा बैठक व बैंक सखी समन्वय बैठक में समय पर उपस्थिति": "Timely attendance in monthly CLF review meeting and Bank Sakhi coordination meeting",
  "CLF जेंडर फोरम पंजी": "CLF Gender Forum Register",
  "CLF निधि स्वीकृति पत्र": "CLF Fund Sanction Letter",
  "DPR फाइल / OSF रिकॉर्ड": "DPR File / OSF Record",
  "FFS उपस्थिति पंजी": "FFS Attendance Register",
  "FLCRP (वित्तीय साक्षरता कैडर) मासिक कार्य प्रगति प्रतिवेदन": "FLCRP (Financial Literacy Cadre) Monthly Progress Report",
  "FNHW - पोषण सखी मासिक कार्य प्रगति प्रतिवेदन": "FNHW - Poshan Sakhi Monthly Progress Report",
  "IFC / CIF / VRF / बैंक ऋण (CCL/KCC) हेतु आजीविका निवेश योजना (LIP) व पत्रावली तैयारी": "Preparation of Livelihood Investment Plan (LIP) and loan files for IFC / CIF / VRF / Bank Loan (CCL/KCC)",
  "IFC लाभार्थी सर्वे पंजी": "IFC Beneficiary Survey Register",
  "Integrated Farming Cluster (IFC) कैडर मासिक कार्य प्रगति प्रतिवेदन": "Integrated Farming Cluster (IFC) Cadre Monthly Progress Report",
  "LIP व बैंक स्वीकृति": "LIP & Bank Sanction",
  "LokOS / BL पोर्टल": "LokOS / BL Portal",
  "LokOS / CLF पंजी": "LokOS / CLF Register",
  "LokOS / FNHW डिजिटल पोर्टल पर मासिक डेटा अपलोड एवं CLF समीक्षा बैठक में उपस्थिति": "Monthly data upload on LokOS / FNHW digital portal and attendance in CLF review meeting",
  "LokOS / MIS डेटा अद्यतनीकरण: कम्प्यूटर ऑपरेटर के माध्यम से प्रति माह 10 तारीख तक समस्त प्रोफाइल्स व ट्रांजैक्शन अपडेट कराना": "LokOS / MIS Data Updation: Ensure all profiles and transactions are updated via computer operator by the 10th of every month",
  "LokOS / PG पोर्टल पर मासिक कारोबार प्रविष्टि एवं CLF समीक्षा बैठक में समय पर उपस्थिति": "Monthly turnover entry on LokOS / PG portal and timely attendance in CLF review meeting",
  "LokOS / आजीविका पोर्टल पर मासिक प्रविष्टि व CLF/VO समीक्षा बैठकों में नियमित उपस्थिति": "Monthly data entry on LokOS / Livelihood portal and regular attendance in CLF/VO review meetings",
  "LokOS / उद्यम पोर्टल पर मासिक डेटा अपलोड व CLF/VO समीक्षा बैठकों में उपस्थिति": "Monthly data upload on LokOS / Enterprise portal and attendance in CLF/VO review meetings",
  "LokOS / जेंडर पोर्टल पर मासिक डेटा अपलोड एवं CLF समीक्षा बैठक में समय पर उपस्थिति": "Monthly data upload on LokOS / Gender portal and timely attendance in CLF review meeting",
  "LokOS / बीमा रसीद": "LokOS / Insurance Receipt",
  "LokOS अप्रूवल स्टेटस": "LokOS Approval Status",
  "LokOS ऐप / FI ट्रैकर पर सदस्यों के बीमा व बैंक खाता विवरण की शत-प्रतिशत प्रविष्टि": "100% data entry of members' insurance and bank account details on LokOS app / FI tracker",
  "LokOS ऐप एवं NRLM बैंक लिंकेज पोर्टल पर नए खाते, स्वीकृति व वितरण की शत-प्रतिशत प्रविष्टि": "100% entry of new accounts, sanctions, and disbursements on LokOS app and NRLM Bank Linkage portal",
  "LokOS ऐप पर समूह/सदस्य प्रोफाइल अद्यतन व बीमा (PMJJBY/PMSBY) आच्छादन": "SHG/member profile updation on LokOS app and insurance (PMJJBY/PMSBY) coverage",
  "LokOS ऐप/पोर्टल पर SHG एवं VO के मासिक लेनदेन (Cut-off) की लाइव प्रविष्टि": "Live entry of monthly SHG and VO transactions (Cut-off) on LokOS app/portal",
  "LokOS डैशबोर्ड": "LokOS Dashboard",
  "MCP / बीमा रसीद": "MCP / Insurance Receipt",
  "MCP व बैंक पत्रावली": "MCP & Bank File",
  "MCP व बैंक फाइल": "MCP & Bank File",
  "MIS / CLF पंजी": "MIS / CLF Register",
  "MIS स्टेटस रिपोर्ट": "MIS Status Report",
  "Micro Enterprise Development CRP (MED-CRP) मासिक प्रतिवेदन": "Micro Enterprise Development CRP (MED-CRP) Monthly Report",
  "NPA हो चुके समूह खातों का समझौता / नियमितीकरण (Upgradation) कर पुनः सक्रिय कराना": "Settlement / regularization (upgradation) and reactivation of NPA SHG bank accounts",
  "OSF की सशुल्क सेवाओं से निर्धारित सेवा शुल्क (User Fee) संग्रहण कर CLF/OSF खाते में जमा करना": "Collection of prescribed user fees from paid OSF services and deposit into CLF/OSF account",
  "OSF केंद्र व फील्ड में गैर-कृषि (Non-Farm) उद्यमियों को व्यवसाय चयन व समस्या समाधान परामर्श": "Business selection and troubleshooting counseling for non-farm entrepreneurs at OSF center and field",
  "OSF पोर्टल / LokOS पर मासिक डेटा अपलोड व CLF समीक्षा बैठक में समय पर उपस्थिति": "Monthly data upload on OSF portal / LokOS and timely attendance in CLF review meeting",
  "OSF विजिटर/परामर्श पंजी": "OSF Visitor / Counseling Register",
  "One-Stop Facility (OSF) CRP (Non-Farm) मासिक कार्य प्रगति प्रतिवेदन": "One-Stop Facility (OSF) CRP (Non-Farm) Monthly Progress Report",
  "PG का शुद्ध लाभ / बचत (₹)": "PG Net Profit / Savings (₹)",
  "PG कार्यवाही पंजी": "PG Proceedings Register",
  "PG कार्यवाही व बिक्री": "PG Proceedings & Sales",
  "PG के माध्यम से कृषि/उद्यानिकी/वनोपज/पशुधन उपज का एकत्रीकरण एवं सामूहिक बिक्री": "Aggregation and collective marketing of farm, horticulture, NTFP, and livestock produce via PG",
  "PG को कार्यशील पूंजी (Working Capital / CIF / PG निधि) स्वीकृति एवं सदुपयोग सुनिश्चित करना": "Ensure sanction and proper utilization of working capital (CIF / PG Fund) for Producer Groups",
  "PG लेजर व पासबुक": "PG Ledger & Passbook",
  "PG सदस्यों हेतु गुणवत्तापूर्ण बीज, जैविक खाद, पैकेजिंग सामग्री व पशु आहार का सामूहिक क्रय": "Collective purchase of quality seeds, organic manure, packaging materials, and cattle feed for PG members",
  "PG सामूहिक बिक्री (₹)": "PG Collective Sales (₹)",
  "PG से सामूहिक बिक्री (क्विंटल)": "Collective Sale via PG (Quintals)",
  "PG स्तर पर रोकड़ बही, स्टॉक पंजी, विक्रय पंजी व सदस्य पासबुक का मासिक अद्यतनीकरण": "Monthly updation of cashbook, stock register, sales register, and member passbooks at PG level",
  "PIP सदस्य सूची": "PIP Member List",
  "PRAN / पासबुक प्रति": "PRAN / Passbook Copy",
  "RBK / SHG पुस्तिका": "RBK / SHG Booklets",
  "SHG कार्यवाही पंजी": "SHG Proceedings Register",
  "SHG की मूल पुस्तिकाओं (कार्यवाही, बचत, ऋण व रोकड़ बही) के लेखन में सहयोग": "Assistance in maintaining primary SHG books (proceedings, savings, loan, and cashbook)",
  "SHG परिवारों में कम लागत के उन्नत बकरी/कुक्कुट आवास (Raised Shed / Night Shelter)": "Low-cost improved goat/poultry shelters (Raised Shed / Night Shelter) in SHG households",
  "SHG परिवारों में गैर-कृषि सूक्ष्म उद्यम (विनिर्माण, प्रसंस्करण, व्यापार व सेवा) हेतु उद्यमी चयन": "Identification of entrepreneurs in SHG households for non-farm micro-enterprises (manufacturing, processing, trade, service)",
  "SHG परिवारों में गैर-कृषि स्टार्ट-अप (विनिर्माण, व्यापार व सेवा क्षेत्र) हेतु उद्यमी चिन्हांकन": "Identification of entrepreneurs in SHG households for non-farm start-ups (manufacturing, trade, service)",
  "SHG परिवारों में पोषण वाटिका (Nutri-Garden) की स्थापना एवं मौसमी साग-सब्जी उत्पादन": "Establishment of Nutri-Gardens and seasonal vegetable cultivation in SHG households",
  "SHG परिवारों में शौचालय उपयोग, हाथ धुलाई, स्वच्छ पेयजल व मासिक धर्म स्वच्छता (MHM)": "Toilet usage, handwashing, safe drinking water, and Menstrual Hygiene Management (MHM) in SHG households",
  "SHG बैठक पंजी": "SHG Meeting Register",
  "SHG रिपोर्ट": "SHG Report",
  "SHG रोकड़ बही": "SHG Cashbook",
  "SHG व VO की मासिक बैठकों में नियमित उपस्थिति एवं LokOS / आजीविका डेटा प्रविष्टि": "Regular attendance in monthly SHG & VO meetings and LokOS / Livelihood data entry",
  "SHG व ग्राम स्तर पर वित्तीय साक्षरता (FL) प्रशिक्षण सत्र एवं घरेलू आय-व्यय बजट कार्यशाला": "Financial literacy (FL) training sessions and household budget workshops at SHG and village level",
  "SHG सदस्यों को बैंक शाखा में जमा-निकासी वाउचर भरने, केवाईसी (KYC) व चेक क्लियरेंस सहयोग": "Assisting SHG members with bank deposit/withdrawal vouchers, KYC, and cheque clearance at bank branches",
  "SHG/VO रिपोर्ट": "SHG/VO Report",
  "SHG/ग्राम स्तर पर जेंडर संवेदनशीलता (नई चेतना / कुरीति उन्मूलन / बाल विवाह रोकथाम) अभियान": "Gender sensitization campaigns (Nai Chetna, social evil eradication, child marriage prevention) at SHG/village level",
  "SVEP CRP-EP (Non-Farm Cadre) मासिक कार्य प्रगति प्रतिवेदन": "SVEP CRP-EP (Non-Farm Cadre) Monthly Progress Report",
  "SVEP MIS / LokOS पोर्टल पर मासिक प्रविष्टि व CLF/VO समीक्षा बैठकों में उपस्थिति": "Monthly data entry on SVEP MIS / LokOS portal and attendance in CLF/VO review meetings",
  "Udyam/FSSAI पंजीकृत इकाई": "Udyam/FSSAI Registered Units",
  "VHSND में लाभान्वित SHG सदस्य": "SHG Members Benefited in VHSND",
  "VO FI उप-समिति पंजी": "VO FI Sub-Committee Register",
  "VO SAC कार्यवाही पंजी": "VO SAC Proceedings Register",
  "VO आजीविका रिपोर्ट": "VO Livelihood Report",
  "VO ऋण वसूली पंजी": "VO Loan Recovery Register",
  "VO कार्यवाही पंजी": "VO Proceedings Register",
  "VO को प्राप्त RF / CIF / VRF निधि का उपयोग एवं 100% लेखांकन": "Utilization and 100% accounting of RF / CIF / VRF funds received by VO",
  "VO बैठक पंजी": "VO Meeting Register",
  "VO लेजर व क्लोजिंग": "VO Ledger & Closing",
  "VO सदस्यता पंजी": "VO Membership Register",
  "VO सर्वे व फोटो": "VO Survey & Photo",
  "VO स्तर पर रोकड़ बही, सामान्य खाता बही (General Ledger) व स्टॉक पंजी पूर्ण": "Completion of cashbook, general ledger, and stock register at VO level",
  "VO/CLF ऋण पंजी": "VO/CLF Loan Register",
  "VRF / स्वास्थ्य ऋण लाभार्थी": "VRF / Health Loan Beneficiaries",
  "WASH चेकलिस्ट": "WASH Checklist",
  "e-KYC / जागरूकता पंजी": "e-KYC / Awareness Register",
  "अंबिकापुर (Ambikapur)": "Ambikapur",
  "अटल पेंशन योजना (APY) एवं सुकन्या समृद्धि योजना से पात्र परिवारों को जोड़ना": "Linking eligible families with Atal Pension Yojana (APY) and Sukanya Samriddhi Yojana",
  "अतिदेय (Overdue) एवं संभावित NPA वाले SHG का ग्राम संगठन (VO) के साथ गृह भेंट फॉलो-अप": "Home-visit follow-up of overdue and potential NPA SHGs along with Village Organization (VO)",
  "अतिदेय ऋण (Overdue / NPA) वाले SHG/सदस्यों की सूची व फॉलो-अप लेखांकन": "Listing and follow-up accounting of SHGs/members with overdue / NPA loans",
  "अनिवार्य": "Mandatory",
  "अनुमोदित बिजनेस प्लान": "Approved Business Plan",
  "अनौपचारिक/महंगे साहूकारी ऋण से मुक्ति हेतु समूह व बैंक ऋण के लाभ पर परामर्श अभियान": "Counseling campaign on benefits of SHG and bank loans to eliminate high-interest informal moneylender debt",
  "अन्य / विशेष संकुल": "Other / Special Cluster",
  "अभिसरण पत्रावली": "Convergence File",
  "अभिसरण प्रमाणन": "Convergence Certification",
  "अभिसरण व VO पंजी": "Convergence & VO Register",
  "अभिसरण सूची": "Convergence List",
  "अभिसरण से स्वीकृत कार्य": "Works Approved via Convergence",
  "आंगनबाड़ी (ICDS), मितानिन (ASHA) व स्वास्थ्य केंद्र से समन्वय कर सरकारी योजनाओं का लाभ": "Coordination with Anganwadi (ICDS), Mitanin (ASHA), and health centers for government scheme benefits",
  "आंतरिक एवं वैधानिक अंकेक्षण (Audit): समयबद्ध ऑडिट कराना एवं पाई गई त्रुटियों का निराकरण (SOP पृ. 56) कराना": "Internal & Statutory Audit: Conduct timely audits and resolve discrepancies as per SOP (p. 56)",
  "आजीविका गतिविधियों का विस्तार: कृषि, पशुपालन व गैर-कृषि व्यक्तिगत/सामूहिक सूक्ष्म उद्यमों का संचालन व लिंकेज कराना": "Livelihood Expansion: Facilitate farm, livestock, and non-farm individual/group micro-enterprises and linkages",
  "आजीविका रजिस्टर": "Livelihood Register",
  "आजीविका से जुड़े परिवार": "Families Linked to Livelihoods",
  "आजीविका सेवा केंद्र (Agri-Nutri / Input Shop) से गुणवत्तापूर्ण बीज, जैविक खाद व आदान आपूर्ति": "Supply of quality seeds, organic manure, and inputs through Livelihood Service Center (Agri-Nutri / Input Shop)",
  "आदर्श वित्तीय नियमावली: सीएलएफ में दोहरी लेखा प्रणाली, कैश लिमिट (अधिकतम 5000) एवं चेक संचालन अनुपालन कराना": "Model Financial Rules: Enforce double-entry bookkeeping, cash limit (max ₹5,000), and cheque operations in CLF",
  "आवंटित SHG की साप्ताहिक/मासिक बैठकों में नियमित उपस्थिति एवं पंचसूत्र पालन": "Regular attendance in weekly/monthly meetings of allocated SHGs and Panchsutra compliance",
  "आवंटित उत्पादक समूहों (PG) की मासिक कार्यकारिणी बैठक एवं वार्षिक कार्ययोजना समीक्षा": "Monthly executive meeting and annual action plan review of allocated Producer Groups (PGs)",
  "आवंटित ग्राम संगठनों (VO) की मासिक बैठक व FNHW उप-समिति बैठक में सहभागिता": "Participation in monthly meetings and FNHW sub-committee meetings of allocated VOs",
  "आवंटित ग्राम संगठनों (VO) की मासिक बैठकों में उपस्थिति एवं कार्यवृत्त लेखन": "Attendance in monthly meetings of allocated Village Organizations (VOs) and writing minutes",
  "आवंटित ग्राम संगठनों (VO) की सामाजिक कार्य समिति (SAC) की मासिक बैठक व समीक्षा": "Monthly meeting and review of Social Action Committee (SAC) of allocated Village Organizations (VOs)",
  "आवेदन पावती / पोर्टल": "Application Receipt / Portal",
  "ई-कॉमर्स (ONDC / GeM / Amazon / Meesho) व बिहान बाजार/हाट से बिक्री लिंकेज कराना": "Sales linkage via e-commerce (ONDC / GeM / Amazon / Meesho) and Bihaan Bazaar / local haats",
  "ई-मार्केट/बाजार जुड़े उद्यम": "E-Market / Market-Linked Enterprises",
  "उत्पाद की पैकेजिंग, लेबलिंग, बारकोड व गुणवत्ता सुधार हेतु डिज़ाइन/तकनीकी सेवा प्रदान करना": "Provide design/technical services for product packaging, labeling, barcoding, and quality improvement",
  "उत्पाद की सफाई, छंटाई (Sorting), ग्रेडिंग, प्रसंस्करण एवं ब्रांडिंग-पैकेजिंग कार्य": "Cleaning, sorting, grading, processing, and branding-packaging of produce",
  "उत्पाद सैंपल / फोटो": "Product Sample / Photo",
  "उत्पादक समूह (PG) / किसान उत्पादक संगठन (FPO) के माध्यम से उपज का सामूहिक विपणन": "Collective marketing of produce through Producer Group (PG) / Farmer Producer Organization (FPO)",
  "उत्पादक समूह (PG) / सामूहिक विपणन (बकरा/अंडा/दूध बिक्री) व वजन आधारित बिक्री": "Producer Group (PG) / collective marketing (goat/egg/milk sales) and weight-based selling",
  "उत्पादक समूह (PG) की मासिक बैठक, शेयर पूंजी संग्रहण एवं उपज का सामूहिक विपणन": "Monthly meeting of Producer Group (PG), share capital collection, and collective marketing of produce",
  "उत्पादक समूहों (PG) को किसान उत्पादक संगठन (FPO) से जोड़ना एवं सदस्यों को समय पर भुगतान": "Linking Producer Groups (PGs) with FPOs and ensuring timely payment to members",
  "उदयपुर (Udaipur)": "Udaipur",
  "उद्यम P&L विवरण": "Enterprise P&L Statement",
  "उद्यम पंजीयन (Udyam), FSSAI फूड लाइसेंस, GST या स्थानीय गुमाश्ता पंजीयन पूर्ण कराना": "Completion of Udyam registration, FSSAI food license, GST, or local shop registration",
  "उद्यम पंजीयन (Udyam), FSSAI फूड लाइसेंस, GST, पैन व गुमाश्ता पंजीयन ऑनलाइन पूर्ण कराना": "Online completion of Udyam registration, FSSAI food license, GST, PAN, and local registration",
  "उद्यम रोकड़ बही/P&L": "Enterprise Cashbook / P&L",
  "उद्यमियों की दैनिक आय-व्यय पुस्तिका (Bookkeeping), लागत निर्धारण व लाभ-हानि लेखन": "Daily income-expenditure bookkeeping, costing, and P&L accounting for entrepreneurs",
  "उद्यमियों की दैनिक आय-व्यय पुस्तिका (Business Bookkeeping) व मासिक लाभ-हानि (P&L) लेखन": "Daily business bookkeeping and monthly P&L accounting for entrepreneurs",
  "उद्यमियों को दैनिक बहीखाता (Bookkeeping), लागत गणना व मासिक लाभ-हानि (P&L) तैयार कराना": "Preparing daily bookkeeping, cost calculation, and monthly P&L statements for entrepreneurs",
  "उद्यमी सर्वे पंजी": "Entrepreneur Survey Register",
  "उद्यमों का कुल मासिक टर्नओवर (₹)": "Total Monthly Turnover of Enterprises (₹)",
  "उन्नत नस्ल सुधार (प्रजनन हेतु उन्नत बकरा/चूजा उपलब्धता व कृत्रिम गर्भाधान सहयोग)": "Breed improvement (availability of improved buck/chicks for breeding and artificial insemination support)",
  "उन्नत फसल पद्धति (सब्जी, दलहन, तिलहन, श्रीअन्न, फलदार बगीचा) व प्राकृतिक खेती विस्तार": "Improved cropping practices (vegetables, pulses, oilseeds, millets, fruit orchards) and natural farming expansion",
  "उन्नत शेड वाले कुल परिवार": "Total Families with Improved Shed",
  "उप-समिति मिनिट्स": "Sub-Committee Minutes",
  "उप-समितियों की सक्रियता: सीएलएफ की उप-समितियों (निगरानी, सामाजिक, आजीविका आदि) की मासिक बैठक व समीक्षा कराना": "Sub-Committee Activity: Conduct monthly meetings and reviews of CLF sub-committees (Monitoring, Social, Livelihood, etc.)",
  "ऋण वापसी एवं डीसीबी (DCB) अनुश्रवण: ग्राम संगठनों से सीएलएफ को निर्धारित मासिक किस्त व ब्याज की शत-प्रतिशत री-पेमेंट सुनिश्चित कराना": "Loan Repayment & DCB Monitoring: Ensure 100% monthly principal and interest repayment from VOs to CLF",
  "एकल महिला, परित्यक्ता, विधवा व दिव्यांग महिलाओं को SHG एवं लखपति दीदी पहल से जोड़ना": "Linking single, deserted, widowed, and differently-abled women with SHGs and Lakhpati Didi initiative",
  "कच्चा माल (Raw Material) व मशीनरी/उपकरण आपूर्तिकर्ताओं से सस्ते दर पर लिंकेज कराना": "Linkage with raw material and machinery/equipment suppliers at affordable rates",
  "कस्टम हायरिंग सेंटर (CHC) / टूल बैंक से आधुनिक कृषि यंत्र किराये पर उपलब्ध कराना": "Providing modern agricultural implements on rent from Custom Hiring Center (CHC) / Tool Bank",
  "कस्टम हायरिंग सेंटर (CHC) के कृषि यंत्रों (रोटावेटर, स्प्रेयर, थ्रेशर आदि) का नियमित संचालन": "Regular operation of Custom Hiring Center (CHC) machinery (rotavator, sprayer, thresher, etc.)",
  "कार्य मूल्यांकन पंजी": "Performance Evaluation Register",
  "कुल CEF ऋण वितरण (₹)": "Total CEF Loan Disbursed (₹)",
  "कुल CEF/ऋण वितरण (₹)": "Total CEF / Loan Disbursed (₹)",
  "कुल CIF/RF प्राप्त राशि (₹)": "Total CIF/RF Received Amount (₹)",
  "कुल FL प्रशिक्षण लाभार्थी": "Total FL Training Beneficiaries",
  "कुल अतिदेय (Overdue) राशि (₹)": "Total Overdue Amount (₹)",
  "कुल ऋण स्वीकृति राशि (₹)": "Total Loan Sanctioned Amount (₹)",
  "कुल कार्यरत SVEP उद्यम": "Total Active SVEP Enterprises",
  "कुल कार्यरत सूक्ष्म उद्यम": "Total Active Micro Enterprises",
  "कुल कृषक SHG परिवार": "Total Farmer SHG Families",
  "कुल गर्भवती व धात्री महिलाएं": "Total Pregnant & Lactating Women",
  "कुल चिन्हित SAM / MAM बच्चे": "Total Identified SAM / MAM Children",
  "कुल परामर्श प्राप्त उद्यमी": "Total Counseled Entrepreneurs",
  "कुल पशुपालक SHG परिवार": "Total Livestock-Rearing SHG Families",
  "कुल बचत राशि (माह अंत तक ₹)": "Total Savings Amount (Up to Month End ₹)",
  "कुल लक्षित IFC परिवार": "Total Targeted IFC Families",
  "कुल वैधानिक पंजीयन पूर्ण": "Total Statutory Registrations Completed",
  "कुल शेयर पूंजी संकलन (₹)": "Total Share Capital Collected (₹)",
  "कुल शेष NPA खाता संख्या": "Total Remaining NPA Accounts",
  "कुल सक्रिय PG सदस्य संख्या": "Total Active PG Members",
  "कुल सक्रिय SHG परिवार": "Total Active SHG Families",
  "कृत्रिम गर्भाधान/प्रजनन अभिलेख": "AI / Breeding Record",
  "कृषि आजीविका हेतु CIF / बैंक ऋण (KCC/CCL) पत्रावली व फसल बीमा आच्छादन": "CIF / bank loan (KCC/CCL) files for farm livelihoods and crop insurance coverage",
  "कृषि उद्योग सखी (Producer Group Cadre) मासिक कार्य प्रगति प्रतिवेदन": "Krishi Udyog Sakhi (Producer Group Cadre) Monthly Progress Report",
  "कृषि विभाग रसीद": "Agriculture Dept. Receipt",
  "कृषि सखी (Krishi Sakhi - Agro-Ecological) मासिक कार्य प्रगति प्रतिवेदन": "Krishi Sakhi (Agro-Ecological Cadre) Monthly Progress Report",
  "कृषि, उद्यानिकी विभाग व कृषि विज्ञान केंद्र (KVK) से समन्वय कर सरकारी योजनाओं का लाभ": "Coordination with Agriculture, Horticulture Dept., and KVK for government scheme benefits",
  "केस डायरी व शुल्क पंजी": "Case Diary & Fee Register",
  "कैडर्स की क्षमता संवर्धन: प्रशिक्षण आवश्यकता पहचान (TNA) कर संकुल स्तर पर रिफ्रेशर प्रशिक्षण का आयोजन कराना": "Cadre Capacity Building: Conduct Training Need Assessment (TNA) and organize cluster-level refresher trainings",
  "क्रेता-विक्रेता अनुबंध (Buy-back), स्थानीय मंडी, संस्थागत खरीदार व बिहान बाजार से जुड़ाव": "Buyer-seller buy-back agreements, local mandi, institutional buyers, and Bihaan Bazaar linkage",
  "क्लेम सेटलमेंट रिकॉर्ड": "Claim Settlement Record",
  "खंड-अ: उत्पादक समूह (PG) गठन, शासन एवं पूंजी निर्माण": "Section-A: Producer Group (PG) Formation, Governance & Capital Building",
  "खंड-अ: उद्यमी चिन्हांकन, उद्यामिता प्रशिक्षण (EDP) एवं व्यवसाय योजना निर्माण": "Section-A: Entrepreneur Identification, EDP Training & Business Plan Preparation",
  "खंड-अ: उद्यमी परामर्श (Business Counseling) एवं वैधानिक लाइसेंस/पंजीयन सेवाएं": "Section-A: Business Counseling & Statutory License/Registration Services",
  "खंड-अ: उन्नत एवं प्राकृतिक खेती (Agro-Ecological Practices) विस्तार": "Section-A: Improved & Natural Farming (Agro-Ecological Practices) Expansion",
  "खंड-अ: एकीकृत कृषि प्रणाली (Multi-Enterprise Farming Model) विस्तार": "Section-A: Integrated Multi-Enterprise Farming Model Expansion",
  "खंड-अ: पशु स्वास्थ्य संरक्षण, टीकाकरण एवं प्राथमिक उपचार सेवाएं": "Section-A: Animal Health Protection, Vaccination & First-Aid Services",
  "खंड-अ: बचत खाता खोलना, लेनदेन सहायता एवं बैंक शाखा समन्वय": "Section-A: Savings Account Opening, Transaction Support & Bank Coordination",
  "खंड-अ: वित्तीय साक्षरता प्रशिक्षण, घरेलू बजट एवं बचत आदत संवर्धन": "Section-A: Financial Literacy Training, Household Budgeting & Savings Promotion",
  "खंड-अ: संभावित उद्यमी पहचान, उद्यामिता प्रशिक्षण (EDP) एवं व्यवसाय योजना निर्माण": "Section-A: Potential Entrepreneur Identification, EDP Training & Business Plan",
  "खंड-अ: संस्थागत जेंडर संरचना (SAC / Gender Forum) एवं क्षमतावर्धन": "Section-A: Institutional Gender Structure (SAC / Gender Forum) & Capacity Building",
  "खंड-अ: संस्थागत बैठक एवं बही-खाता अद्यतनीकरण (Bookkeeping & Registers)": "Section-A: Institutional Meetings & Bookkeeping / Register Updation",
  "खंड-अ: संस्थागत बैठकों में FNHW चर्चा एवं व्यवहार परिवर्तन (SBCC)": "Section-A: FNHW Discussions in Institutional Meetings & Behavior Change (SBCC)",
  "खंड-अ: सामाजिक समावेशन (Social Inclusion), समूह गठन एवं पुनर्जीवन": "Section-A: Social Inclusion, SHG Formation & Revival",
  "खंड-द: OSF सेवा शुल्क (User Fee) राजस्व सृजन, डिजिटल प्रविष्टि एवं अनुपालन": "Section-D: OSF User Fee Revenue Generation, Digital Entry & Compliance",
  "खंड-द: अंतर-विभागीय अभिसरण (Convergence), डिजिटल प्रविष्टि एवं अनुपालन": "Section-D: Inter-Departmental Convergence, Digital Entry & Compliance",
  "खंड-द: आजीविका संवर्धन, ग्राम सभा अभिसरण एवं अनुपालन": "Section-D: Livelihood Promotion, Gram Sabha Convergence & Compliance",
  "खंड-द: डिजिटल डेटा प्रविष्टि (LokOS / FI पोर्टल) एवं संस्थागत अनुपालन": "Section-D: Digital Data Entry (LokOS / FI Portal) & Institutional Compliance",
  "खंड-द: डिजिटल डेटा प्रविष्टि (LokOS / बैंक लिंकेज पोर्टल) एवं संस्थागत अनुपालन": "Section-D: Digital Data Entry (LokOS / Bank Linkage Portal) & Compliance",
  "खंड-द: प्रशिक्षण, ऑडिट सहयोग एवं अनुपालन": "Section-D: Training, Audit Support & Institutional Compliance",
  "खंड-द: लखपति दीदी ट्रैकिंग, डिजिटल प्रविष्टि एवं संस्थागत अनुपालन": "Section-D: Lakhpati Didi Tracking, Digital Entry & Institutional Compliance",
  "खंड-द: वित्तीय बहीखाता, डिजिटल प्रविष्टि (LokOS) एवं संस्थागत अनुपालन": "Section-D: Financial Bookkeeping, Digital Entry (LokOS) & Compliance",
  "खंड-द: संस्थागत सहभागिता, अंतर-विभागीय अभिसरण (Convergence) एवं अनुपालन": "Section-D: Institutional Participation, Inter-Departmental Convergence & Compliance",
  "खंड-द: संस्थागत सहभागिता, अभिसरण (Convergence) एवं अनुपालन": "Section-D: Institutional Participation, Convergence & Compliance",
  "खंड-ब: आजीविका सेवा केंद्र (ASC), कस्टम हायरिंग सेंटर (CHC) एवं उत्पादक समूह (PG)": "Section-B: Livelihood Service Center (ASC), Custom Hiring Center (CHC) & PG",
  "खंड-ब: उद्यम वित्त पोषण (CEF / बैंक लिंकेज), इकाई स्थापना एवं ऋण वसूली": "Section-B: Enterprise Financing (CEF / Bank Linkage), Unit Setup & Recovery",
  "खंड-ब: उन्नत पशु प्रबंधन, पशु पोषण एवं आश्रय (Shed) सुधार": "Section-B: Improved Livestock Management, Nutrition & Shelter (Shed) Upgrade",
  "खंड-ब: किसान पाठशाला (FFS), मृदा स्वास्थ्य एवं स्थानीय जैविक आदान निर्माण": "Section-B: Farmer Field School (FFS), Soil Health & Local Bio-Input Preparation",
  "खंड-ब: पूंजी निवेश (CEF / CIF / बैंक लिंकेज), इकाई स्थापना एवं वसूली": "Section-B: Capital Investment (CEF / CIF / Bank Linkage), Unit Setup & Recovery",
  "खंड-ब: बैंक लिंकेज (CCL - प्रथम/द्वितीय/तृतीय डोज) एवं उद्यम ऋण वितरण": "Section-B: Bank Linkage (CCL - 1st/2nd/3rd Dose) & Enterprise Loan Disbursement",
  "खंड-ब: लक्षित परिवार गृह भेंट (Home Visit) एवं मातृ-शिशु स्वास्थ्य निगरानी": "Section-B: Targeted Household Home Visits & Maternal-Child Health Monitoring",
  "खंड-ब: लैंगिक हिंसा निवारण (GBV Prevention), परामर्श एवं प्रकरण समाधान": "Section-B: Gender-Based Violence (GBV) Prevention, Counseling & Case Resolution",
  "खंड-ब: वित्तीय लेनदेन, ऋण वसूली एवं बैंक लिंकेज प्रबंधन": "Section-B: Financial Transactions, Loan Recovery & Bank Linkage Management",
  "खंड-ब: व्यवसाय योजना (Business Plan / DPR) निर्माण एवं वित्त पोषण सहायता": "Section-B: Business Plan (DPR) Preparation & Financing Assistance",
  "खंड-ब: संस्थागत सुदृढ़ीकरण एवं पंचसूत्र अनुपालन (Institutional Strengthening)": "Section-B: Institutional Strengthening & Panchsutra Compliance",
  "खंड-ब: सामाजिक सुरक्षा बीमा (PMJJBY / PMSBY), अटल पेंशन (APY) एवं दावा निपटान": "Section-B: Social Security Insurance (PMJJBY / PMSBY), APY & Claim Settlement",
  "खंड-ब: सामूहिक आदान आपूर्ति (Input Aggregation) एवं मूल्य संवर्धन (Value Addition)": "Section-B: Collective Input Aggregation & Value Addition",
  "खंड-स: उत्पादक समूह (PG), कस्टम हायरिंग सेंटर (CHC) एवं सामूहिक विपणन": "Section-C: Producer Group (PG), Custom Hiring Center (CHC) & Collective Marketing",
  "खंड-स: उद्यम प्रबंधन, वैधानिक पंजीयन एवं बाजार लिंकेज (Market Linkage)": "Section-C: Enterprise Management, Statutory Registration & Market Linkage",
  "खंड-स: उद्यम बहीखाता, वैधानिक पंजीयन एवं बाजार लिंकेज (OSF Services)": "Section-C: Enterprise Bookkeeping, Statutory Registration & Market Linkage",
  "खंड-स: डिजिटल पोर्टल (LokOS) एवं मासिक वित्तीय समाधान (Reconciliation)": "Section-C: Digital Portal (LokOS) & Monthly Financial Reconciliation",
  "खंड-स: डिजिटल बैंकिंग साक्षरता, साइबर सुरक्षा एवं ऋण अनुशासन": "Section-C: Digital Banking Literacy, Cyber Security & Credit Discipline",
  "खंड-स: पशुपालन आजीविका संवर्धन, विपणन एवं पशु बीमा": "Section-C: Livestock Livelihood Promotion, Marketing & Livestock Insurance",
  "खंड-स: पैकेजिंग-ब्रांडिंग, अकाउंटिंग सहायता एवं डिजिटल/बाजार लिंकेज": "Section-C: Packaging-Branding, Accounting Support & Digital/Market Linkage",
  "खंड-स: पोषण संवेदनशील आजीविका (Agri-Nutri) एवं स्वच्छता (WASH)": "Section-C: Nutrition-Sensitive Livelihoods (Agri-Nutri) & Sanitation (WASH)",
  "खंड-स: महिला अधिकार, संपत्ति स्वामित्व एवं आर्थिक सशक्तिकरण": "Section-C: Women's Rights, Asset Ownership & Economic Empowerment",
  "खंड-स: वित्तीय समावेशन, IFC निधि उपयोग एवं लखपति दीदी संवर्धन": "Section-C: Financial Inclusion, IFC Fund Utilization & Lakhpati Didi Promotion",
  "खंड-स: वित्तीय समावेशन, ऋण वसूली एवं डिजिटल प्रगति": "Section-C: Financial Inclusion, Loan Recovery & Digital Progress",
  "खंड-स: समय पर ऋण वापसी, अतिदेय (Overdue) वसूली एवं NPA नियंत्रण": "Section-C: Timely Loan Repayment, Overdue Recovery & NPA Control",
  "खंड-स: सामूहिक विपणन (Collective Marketing), बाजार लिंकेज एवं FPO जुड़ाव": "Section-C: Collective Marketing, Market Linkage & FPO Integration",
  "खरीदार अनुबंध / रसीद": "Buyer Agreement / Receipt",
  "खाता खोलने की सूची": "Account Opening List",
  "खेत सत्यापन व फोटो": "Field Verification & Photo",
  "गंभीर प्रकरणों का वन स्टॉप सेंटर (सखी केंद्र), महिला थाना, DLSA या चाइल्डलाइन को रेफरल": "Referral of severe cases to One Stop Center (Sakhi Center), Mahila Thana, DLSA, or Childline",
  "गर्भवती महिलाओं (PW) के परिवारों में गृह भेंट (ANC जांच, IFA गोली व पोषण आहार सलाह)": "Home visits to Pregnant Women (PW) households (ANC checkup, IFA tablets & nutrition counseling)",
  "गर्भवती व नवजात मेमनों/चूजों की विशेष देखभाल कर पशु मृत्यु दर में कमी लाना": "Special care of pregnant animals and newborn kids/chicks to reduce livestock mortality",
  "गुणवत्ता जांच रिकॉर्ड": "Quality Check Record",
  "गुणवत्ता मानक (FSSAI / Agmark / जैविक प्रमाणीकरण) एवं उत्पादन लागत गणना में सहयोग": "Support for quality standards (FSSAI / Agmark / organic certification) and production costing",
  "गृह भेंट डायरी": "Home Visit Diary",
  "गैर-कृषि उद्यम से ₹1 लाख+ वार्षिक आय अर्जित करने वाली 'लखपति दीदी' उद्यमियों की ट्रैकिंग": "Tracking 'Lakhpati Didi' entrepreneurs earning ₹1 lakh+ annual income from non-farm enterprises",
  "गोपनीय केस रजिस्टर": "Confidential Case Register",
  "ग्राम संगठन (VO) की मासिक कार्यकारिणी व उप-समिति बैठकों में सक्रिय भागीदारी": "Active participation in monthly executive and sub-committee meetings of Village Organization (VO)",
  "ग्राम सभा/मनरेगा/आवास/पेंशन योजना अभिसरण एवं समय पर VO को रिपोर्ट प्रस्तुति": "Gram Sabha / MGNREGA / Housing / Pension convergence and timely report submission to VO",
  "ग्राम स्तर पर किसान पाठशाला (FFS) व डेमो प्लॉट के माध्यम से कृषक क्षमतावर्धन": "Farmer capacity building through village-level Farmer Field Schools (FFS) and demo plots",
  "ग्राम स्तर पर किसान पाठशाला (Farmer Field School) / प्रदर्शन प्लॉट (CRP-AE) का आयोजन": "Organizing village-level Farmer Field Schools (FFS) / demonstration plots (CRP-AE)",
  "ग्राम स्तर पर पोषण रैली, अन्नप्राशन, गोदभराई या स्वच्छता जागरूकता अभियान आयोजन": "Organizing village-level nutrition rallies, Annaprashan, Godbharai, or sanitation awareness drives",
  "ग्राम स्वास्थ्य, स्वच्छता एवं पोषण दिवस (VHSND) में SHG सदस्यों की उपस्थिति सुनिश्चित करना": "Ensuring attendance of SHG members in Village Health, Sanitation & Nutrition Day (VHSND)",
  "घरेलू जैविक खाद व कीटनाशक (केंचुआ खाद/वर्मीकम्पोस्ट, जीवामृत, नीमास्त्र, दशपर्णी) निर्माण": "Preparation of homemade organic manure & bio-pesticides (vermicompost, Jeevamrit, Neemastra, Dashaparni)",
  "चिन्हित अति-कुपोषित (SAM/MAM) बच्चों व एनीमिक किशोरियों/महिलाओं का विशेष फॉलो-अप": "Special follow-up of identified severely/moderately malnourished (SAM/MAM) children and anemic women/girls",
  "चिन्हित उद्यमियों को RSETI / BRC के माध्यम से उद्यामिता विकास प्रशिक्षण (EDP / Skill)": "Entrepreneurship Development Training (EDP / Skill) for identified entrepreneurs via RSETI / BRC",
  "चिन्हित उद्यमियों को RSETI / संकुल स्तर पर उद्यामिता विकास व कौशल प्रशिक्षण (EDP) दिलाना": "Providing Entrepreneurship Development & Skill Training (EDP) to identified entrepreneurs via RSETI / cluster",
  "छूटे हुए पात्र SHG सदस्यों व परिवारों के व्यक्तिगत बचत बैंक खाते (PMJDY) खुलवाना": "Opening individual savings bank accounts (PMJDY) for left-out eligible SHG members and families",
  "छूटे हुए पात्र गरीब परिवारों की पहचान कर नए SHG में जुड़ाव": "Identifying left-out eligible poor households and linking them into new SHGs",
  "छूटे हुए पात्र जनजातीय (PVTG) परिवारों की पहचान कर नए SHG में जुड़ाव": "Identifying left-out eligible Particularly Vulnerable Tribal Group (PVTG) households into new SHGs",
  "जनपद कार्यालय द्वारा दिया गया अतिरिक्त कार्य का विवरण": "Details of additional work assigned by Janpad / Block Office",
  "जिला कार्यालय द्वारा दिया गया अतिरिक्त कार्य का विवरण": "Details of additional work assigned by District Office",
  "जीबी मिनिट्स": "GB Minutes",
  "जेंडर BRP (Gender Block Resource Person) मासिक कार्य प्रगति प्रतिवेदन": "Gender BRP (Gender Block Resource Person) Monthly Progress Report",
  "टीकाकरण पंजी व AVFO": "Vaccination Register & AVFO",
  "ट्रैकिंग रजिस्टर": "Tracking Register",
  "डिजिटल लेनदेन (UPI, BHIM, AePS, BC सखी सेवा) उपयोग हेतु ग्रामीण महिलाओं को प्रशिक्षित करना": "Training rural women to use digital transactions (UPI, BHIM, AePS, BC Sakhi services)",
  "डिजिटल लेनदेन सक्षम सदस्य": "Digital Transaction Enabled Members",
  "डिजिटल साक्षरता सूची": "Digital Literacy List",
  "डिफॉल्टर ट्रैकिंग पंजी": "Defaulter Tracking Register",
  "डिफॉल्टर ट्रैकिंग शीट": "Defaulter Tracking Sheet",
  "तैयार व्यवसाय योजना (DPR)": "Business Plans (DPR) Prepared",
  "धात्री माताओं एवं 0–2 वर्ष के बच्चों के परिवारों में गृह भेंट (स्तनपान व ऊपरी आहार)": "Home visits to lactating mothers and 0–2 year children households (breastfeeding & complementary feeding)",
  "नई गैर-कृषि सूक्ष्म उद्यम इकाइयों की भौतिक स्थापना एवं मौजूदा उद्यमों का विस्तार (Scale-up)": "Physical setup of new non-farm micro-enterprise units and scale-up of existing enterprises",
  "नई गैर-कृषि स्टार्ट-अप इकाइयों की भौतिक स्थापना एवं मौजूदा उद्यमों का विस्तार (Scale-up)": "Physical setup of new non-farm start-up units and scale-up of existing enterprises",
  "नए स्टार्ट-अप व विस्तारशील उद्यमों हेतु बैंक/CEF योग्य व्यवसाय योजना (DPR / Cashflow) तैयारी": "Preparation of bank/CEF-worthy Business Plans (DPR / Cashflow) for new start-ups and expanding enterprises",
  "नगदी फसल (सब्जी, दलहन, तिलहन, श्रीअन्न/रागी-कोदो व फलदार वृक्षारोपण) विस्तार": "Expansion of cash crops (vegetables, pulses, oilseeds, millets/ragi-kodo, and fruit plantations)",
  "नवगठित / कमजोर SHG के पदाधिकारियों (अध्यक्ष/सचिव/कोषाध्यक्ष) को बही लेखन प्रशिक्षण": "Bookkeeping training for office bearers (President/Secretary/Treasurer) of newly formed / weak SHGs",
  "नवगठित एवं छूटे हुए SHG / VO / PG के बचत बैंक खाते खोलना व पासबुक उपलब्ध कराना": "Opening savings bank accounts and providing passbooks for newly formed and left-out SHGs / VOs / PGs",
  "नवीन SHG का गठन अथवा निष्क्रिय/कमजोर (Grade C/D) समूहों का पुनर्जीवन": "Formation of new SHGs or revival of defunct/weak (Grade C/D) groups",
  "नवीन SHG परिवारों को बकरीपालन / बैकयार्ड कुक्कुट / डेयरी से जोड़ना": "Linking new SHG households with goat rearing / backyard poultry / dairy",
  "नवीन सदस्यों/समूहों का प्रोफाइल एवं बैंक खाता सत्यापन (LokOS Sync)": "Profile and bank account verification of new members/groups (LokOS Sync)",
  "नियमित": "Regular",
  "निवारित एवं रेफरल प्रकरणों के पीड़ितों का नियमित मासिक गृह भेंट फॉलो-अप व पुनर्वास": "Regular monthly home-visit follow-up and rehabilitation of survivors in resolved and referred cases",
  "निवारित बीमा दावे (Claims)": "Insurance Claims Settled",
  "पंचसूत्र पालक SHG (%)": "Panchsutra Compliant SHGs (%)",
  "पंजीयन प्रमाण पत्र": "Registration Certificate",
  "पशु चिकित्सक प्रमाणन": "Veterinary Officer Certification",
  "पशु चिकित्सा विभाग (पशु चिकित्सालय) से समन्वय कर पशु स्वास्थ्य शिविर में सहभागिता": "Coordination with Veterinary Department (Veterinary Hospital) and participation in animal health camps",
  "पशु सखी (Pashu Sakhi) मासिक कार्य प्रगति प्रतिवेदन एवं VO समीक्षा": "Pashu Sakhi (Livestock Cadre) Monthly Progress Report & VO Review",
  "पशु सखी की यूजर चार्ज आय (₹)": "Pashu Sakhi User Charge Income (₹)",
  "पशुओं में नियमित कृमिनाशन (Deworming) एवं बाह्य परजीवी नियंत्रण (Tix/Mites)": "Regular deworming and ectoparasite control (ticks/mites) in livestock",
  "पशुधन एवं मत्स्य घटक (बकरीपालन, बैकयार्ड कुक्कुट, सूकरपालन, डेयरी/मत्स्य) इकाई स्थापना": "Setup of livestock and fishery units (goat rearing, backyard poultry, piggery, dairy/fishery)",
  "पशुधन बीमा आच्छादन एवं CIF / बैंक ऋण से पशु क्रय हेतु पत्रावली तैयारी में सहयोग": "Livestock insurance coverage and assistance in preparing CIF / bank loan files for livestock purchase",
  "पात्र SHG उत्पादक दीदियों को PG से जोड़ना व शत-प्रतिशत सदस्यता व शेयर पूंजी संग्रहण": "Linking eligible SHG producer women to PGs and 100% membership and share capital collection",
  "पात्र SHG की बैंक लिंकेज (CCL) व नवीनीकरण (Enhancement) पत्रावली तैयार कर बैंक में जमा करना": "Preparing and submitting bank linkage (CCL) and enhancement files of eligible SHGs to banks",
  "पात्र SHG के बैंक खाता खुलवाने, RF/CIF मांग पत्र (MCP) व बैंक लिंकेज (CCL) तैयारी": "Opening bank accounts and preparing RF/CIF Micro Credit Plans (MCP) and CCL files for eligible SHGs",
  "पीआरपी (PRP) का मासिक कार्य प्रतिवेदन": "Cluster Coordinator / PRP Monthly Progress Report",
  "पैकेजिंग-ब्रांडिंग सुधार व बिहान बाजार / स्थानीय हाट / संस्थागत खरीदारों से बाजार जुड़ाव": "Packaging-branding improvement and market linkage with Bihaan Bazaar / local haats / institutional buyers",
  "पोर्टल / CLF पंजी": "Portal / CLF Register",
  "प्रधानमंत्री जीवन ज्योति बीमा योजना (PMJJBY - ₹436) में पात्र सदस्यों का नया नामांकन": "New enrollment of eligible members in Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY - ₹436)",
  "प्रधानमंत्री सुरक्षा बीमा योजना (PMSBY - ₹20) में पात्र सदस्यों व परिवारों का नया नामांकन": "New enrollment of eligible members and families in Pradhan Mantri Suraksha Bima Yojana (PMSBY - ₹20)",
  "प्रशिक्षण उपस्थिति": "Training Attendance",
  "प्रशिक्षण उपस्थिति पंजी": "Training Attendance Register",
  "प्रशिक्षण प्रमाण पत्र": "Training Certificate",
  "प्रशिक्षण रिपोर्ट": "Training Report",
  "प्रसंस्करण लॉगबुक": "Processing Logbook",
  "प्रस्ताव पंजी": "Resolution / Proposal Register",
  "प्राकृतिक खेती रकबा (एकड़)": "Natural Farming Area (Acres)",
  "प्राकृतिक व जैविक खेती (Non-Pesticide Management - NPM) अंतर्गत आच्छादित परिवार व रकबा": "Households and acreage covered under natural & organic farming (Non-Pesticide Management - NPM)",
  "फसल प्रदर्शन पंजी": "Crop Demonstration Register",
  "फसल बीमा / KCC लाभार्थी": "Crop Insurance / KCC Beneficiaries",
  "फॉलो-अप डायरी": "Follow-Up Diary",
  "फोटो व उपस्थिति पंजी": "Photo & Attendance Register",
  "बकरी, कुक्कुट, सूकर व गोवंश का मौसमी टीकाकरण (PPR, FMD, रानीखेत आदि)": "Seasonal vaccination of goats, poultry, pigs, and cattle (PPR, FMD, Ranikhet, etc.)",
  "बचत-ऋण पुस्तिका": "Savings-Loan Passbook",
  "बतौली (Batouli)": "Batouli",
  "बाजार व्यवहार्यता (Feasibility) आधारित व्यवसाय योजना (Business Plan / DPR) तैयार करना": "Preparing market feasibility-based Business Plans (DPR)",
  "बीज पंजी / फोटो": "Seed Register / Photo",
  "बीजोपचार (बीजामृत/जैविक), कतार बोनी, श्री-विधि (SRI) व अंतरवर्तीय फसल अपनाने वाले कृषक": "Farmers adopting seed treatment (Beejamrit/bio), line sowing, SRI, and intercropping",
  "बीमा आच्छादित सदस्य": "Insurance Covered Members",
  "बीमा पॉलिसी / MCP": "Insurance Policy / MCP",
  "बीमा रसीद / बैंक सूची": "Insurance Receipt / Bank List",
  "बीमार पशुओं का प्राथमिक उपचार (First Aid) एवं समय पर बधियाकरण (Castration)": "First-aid treatment of sick animals and timely castration",
  "बैंक ऋण वसूली शीट": "Bank Loan Recovery Sheet",
  "बैंक क्रेडिट लिंकेज (CCL): बैंक शाखाओं से समन्वय कर समूहों का क्रेडिट लिंकेज व नवीनीकरण प्रकरण तैयार/स्वीकृत कराना": "Bank Credit Linkage (CCL): Coordinate with bank branches to prepare and sanction SHG credit linkage and renewal proposals",
  "बैंक पावती रजिस्टर": "Bank Acknowledgment Register",
  "बैंक पासबुक प्रति": "Bank Passbook Copy",
  "बैंक मित्र / बैंक सखी मासिक कार्य प्रगति प्रतिवेदन": "Bank Mitra / Bank Sakhi Monthly Progress Report",
  "बैंक मित्र सेवा पंजी": "Bank Mitra Service Register",
  "बैंक लिंकेज (CCL) प्राप्त समस्त सक्रिय SHG की मासिक ऋण किश्त जमा कराना (95%+ वसूली)": "Ensuring monthly loan installment deposit of all CCL-linked active SHGs (95%+ recovery)",
  "बैंक लिंकेज (CCL) व CIF ऋण की समय पर किश्त वापसी एवं अच्छे क्रेडिट स्कोर (CIBIL) पर मार्गदर्शन": "Guidance on timely repayment of CCL & CIF loans and maintaining a good credit score (CIBIL)",
  "बैंक लिंकेज (CCL) स्वीकृत व नवीनीकरण हेतु पात्र SHG की फाइल व लेखा तैयारी": "File and account preparation for eligible SHGs for CCL sanction and renewal",
  "बैंक लिंकेज (मुद्रा ऋण, PMEGP, PMFME, स्टैंड-अप इंडिया) हेतु पत्रावली व ऋण स्वीकृति": "Loan file preparation and sanction under bank linkage (Mudra, PMEGP, PMFME, Stand-Up India)",
  "बैंक शाखा प्रमाणन": "Bank Branch Certification",
  "बैंक शाखा से समन्वय कर जमा की गई CCL की स्वीकृति (Sanction) सुनिश्चित करना": "Coordinating with bank branches to ensure sanction of submitted CCL proposals",
  "बैंक समाधान विवरण": "Bank Reconciliation Statement (BRS)",
  "बैंक स्टेटमेंट / पासबुक": "Bank Statement / Passbook",
  "बैंक स्वीकृति पत्र": "Bank Sanction Letter",
  "बैकयार्ड पोल्ट्री / बकरीपालन / श्रीअन्न (Millets) व स्थानीय पौष्टिक आहार उपभोग प्रोत्साहन": "Promotion of backyard poultry, goat rearing, millets, and local nutritious food consumption",
  "भौतिक निरीक्षण": "Physical Inspection",
  "भौतिक सत्यापन व फोटो": "Physical Verification & Photo",
  "मनरेगा (डबरी, भूमि सुधार, शेड), कृषि, उद्यानिकी व पशुपालन विभाग से अभिसरण स्वीकृति": "Convergence approvals from MGNREGA (farm ponds, land development, sheds), Agriculture, Horticulture, and Animal Husbandry",
  "मशरूम उत्पादन पंजी व फोटो": "Mushroom Production Register & Photo",
  "मशरूम खेती (Mushroom Farming) इकाई स्थापना, स्पॉन/बैग उत्पादन एवं विपणन विस्तार": "Mushroom farming unit establishment, spawn/bag production, and marketing expansion",
  "महिला एवं बाल विकास, पुलिस, विधिक सेवा (DLSA) व पंचायत विभाग से अभिसरण लाभ": "Convergence benefits from Women & Child Development, Police, Legal Services (DLSA), and Panchayat Dept.",
  "महिलाओं के नाम भूमि/आवास पट्टा (संयुक्त स्वामित्व) व वनाधिकार (FRA) दावा हेतु सहयोग": "Support for joint land/housing titles (Patta) and Forest Rights Act (FRA) claims in women's names",
  "मांग के विरुद्ध वसूली (%)": "Recovery Against Demand (%)",
  "मासिक": "Monthly",
  "मासिक बचत एवं आंतरिक ऋण (Internal Lending) वसूली की लेखा प्रविष्टि": "Accounting entry of monthly savings and internal lending recovery",
  "मासिक भौतिक लक्ष्य / उपलब्धि": "Monthly Physical Target / Achievement",
  "माह का कुल बिक्री टर्नओवर (₹)": "Total Monthly Sales Turnover (₹)",
  "माह के अंत में बैंक पासबुक शेष और रोकड़ बही शेष का मिलान (BRS)": "Month-end reconciliation of bank passbook balance and cashbook balance (BRS)",
  "माह में CHC/ASC आय (₹)": "Monthly CHC / ASC Income (₹)",
  "माह में कुल ऋण वसूली (₹)": "Total Loan Recovered in Month (₹)",
  "माह में कुल ऋण वितरण (₹)": "Total Loan Disbursed in Month (₹)",
  "माह में कुल कृमिनाशित पशु": "Total Dewormed Animals in Month",
  "माह में कुल टीकाकृत पशु/पक्षी": "Total Vaccinated Animals/Birds in Month",
  "माह में खुले नए बचत खाते": "New Savings Accounts Opened in Month",
  "माह में जमा CCL पत्रावली": "CCL Files Submitted in Month",
  "माह में जुड़े नए परिवार": "New Families Joined in Month",
  "माह में दर्ज कुल जेंडर प्रकरण": "Total Gender Cases Registered in Month",
  "माह में नए APY नामांकन": "New APY Enrollments in Month",
  "माह में नए PMJJBY नामांकन": "New PMJJBY Enrollments in Month",
  "माह में नए PMSBY नामांकन": "New PMSBY Enrollments in Month",
  "माह में पशु मृत्यु संख्या": "Animal Mortality Count in Month",
  "माह में संकलित यूजर फीस (₹)": "User Fee Collected in Month (₹)",
  "माह में सामूहिक आदान क्रय (₹)": "Collective Input Purchase in Month (₹)",
  "माह में सामूहिक उपज बिक्री (क्विं.)": "Collective Produce Sale in Month (Qtl.)",
  "माह में स्थापित नए उद्यम": "New Enterprises Established in Month",
  "माह में स्वीकृत CCL संख्या": "CCL Sanctioned Count in Month",
  "मुख्य निष्पादन संकेतक (KPI Points - SOP आधार)": "Key Performance Indicators (KPI Points - SOP Basis)",
  "मृत्यु/दुर्घटना होने पर लंबित बीमा दावों (Insurance Claim) का दस्तावेज तैयार कर निपटान कराना": "Preparing documentation and settling pending insurance claims in case of death/accident",
  "मृदा स्वास्थ्य कार्ड (Soil Health Card) हेतु मिट्टी नमूना संग्रहण व संतुलित उर्वरक सलाह": "Soil sample collection for Soil Health Cards and balanced fertilizer advisory",
  "मैनपाट (Mainpat)": "Mainpat",
  "युवा कौशल प्रशिक्षण नामांकन: DDU-GKY, R-SETI एवं लाइवलीहुड कॉलेज हेतु पात्र ग्रामीण युवाओं का चिन्हांकन व मोबिलाइजेशन कराना": "Youth Skill Enrollment: Identify and mobilize eligible rural youth for DDU-GKY, R-SETI, and Livelihood College",
  "रसीद बुक व बैंक पासबुक": "Receipt Book & Bank Passbook",
  "राजस्व/ग्राम सभा सूची": "Revenue / Gram Sabha List",
  "रिसोर्स बुककीपर (Resource Bookkeeper - RBK) मासिक कार्य प्रगति प्रतिवेदन": "Resource Bookkeeper (RBK) Monthly Progress Report",
  "रेफरल पावती व फॉलो-अप": "Referral Receipt & Follow-Up",
  "लंबित (Pending) प्रकरण संख्या": "Pending Cases Count",
  "लक्षित SHG परिवारों को 2 या अधिक आजीविका घटकों (कृषि + उद्यानिकी + पशुपालन/मत्स्य) से जोड़ना": "Linking targeted SHG households with 2 or more livelihood components (agriculture + horticulture + livestock/fishery)",
  "लखनपुर (Lakhanpur)": "Lakhanpur",
  "लखपति दीदी / उद्यमी सदस्यों को व्यक्तिगत उद्यम ऋण (मुद्रा / PMFME / KCC) दिलाने में सहयोग": "Assisting Lakhpati Didi / entrepreneur members in securing individual enterprise loans (Mudra / PMFME / KCC)",
  "लखपति दीदी उद्यमी संख्या": "Lakhpati Didi Entrepreneur Count",
  "लखपति दीदी पहल अंतर्गत SHG परिवारों को कृषि/पशुपालन/गैर-कृषि आजीविका से जोड़ना": "Linking SHG households to farm/livestock/non-farm livelihoods under Lakhpati Didi initiative",
  "लखपति दीदी पहल अंतर्गत परिवारवार वार्षिक आय वृद्धि ट्रैकिंग (₹1 लाख+ लक्ष्य)": "Household-wise annual income growth tracking under Lakhpati Didi initiative (₹1 lakh+ target)",
  "लखपति दीदी प्रोफाइल": "Lakhpati Didi Profile",
  "लुण्ड्रा (Lundra)": "Lundra",
  "लेखा बही": "Account Ledger",
  "वर्तमान बैंक ऋण वापसी (%)": "Current Bank Loan Repayment (%)",
  "वार्षिक": "Annual",
  "वार्षिक आमसभा (GB): वित्तीय वर्ष समाप्ति के 3 माह भीतर वार्षिक आमसभा तैयारी व सफल क्रियान्वयन कराना": "Annual General Body (GB): Prepare and conduct AGM within 3 months of financial year close",
  "विक्रय एवं PG पंजी": "Sales & PG Register",
  "विक्रय रजिस्टर व बिल": "Sales Register & Bills",
  "विक्रय व PG पंजी": "Sales & PG Register",
  "विक्रय व ऑनबोर्डिंग पंजी": "Sales & Onboarding Register",
  "विक्रय व प्रदर्शनी पंजी": "Sales & Exhibition Register",
  "वितरित CEF / उद्यम ऋण की समय पर मासिक किश्त वसूली (100% Repayment) फॉलो-अप": "Follow-up for timely monthly installment recovery (100% Repayment) of disbursed CEF / enterprise loans",
  "वितरित आजीविका ऋण की समय पर किश्त वसूली (100% Repayment) हेतु नियमित फॉलो-अप": "Regular follow-up for timely installment recovery (100% Repayment) of disbursed livelihood loans",
  "वित्त पोषित उद्यमों का नियमित फॉलो-अप कर 100% मासिक ऋण किश्त वसूली सुनिश्चित करना": "Regular follow-up of financed enterprises to ensure 100% monthly loan installment recovery",
  "विशेष व वंचित परिवारों का समावेशन: एससी/एसटी, अति-गरीब व छूटे परिवारों का नवीन समूह गठन/जुड़ाव सुनिश्चित कराना": "Inclusion of Special & Deprived Households: Form/link new SHGs for SC/ST, Poorest of Poor, and excluded families",
  "वेंडर लिंकेज रजिस्टर": "Vendor Linkage Register",
  "व्यक्तिगत ऋण सूची": "Individual Loan List",
  "व्यवसाय योजना फाइल": "Business Plan File",
  "व्यवहार्य व्यवसाय योजना (Viable Business Plan) तैयार कर CLF/BRC में अनुमोदन हेतु प्रस्तुति": "Preparing viable business plans and presenting them at CLF/BRC for approval",
  "शाखा प्रबंधक एवं ग्राम संगठनों के मध्य मासिक बैंक-समूह समन्वय बैठक (CBRM) आयोजन": "Organizing monthly Community-Bank Coordination Meetings (CBRM) between Branch Manager and VOs",
  "शासकीय योजना लाभान्वित महिलाएं": "Women Benefited from Govt Schemes",
  "शासकीय योजनाओं (PMFME, PMEGP, मुद्रा ऋण, मुख्यमंत्री स्वरोजगार) हेतु ऑनलाइन आवेदन सहयोग": "Online application assistance for government schemes (PMFME, PMEGP, Mudra Loan, Mukhyamantri Swarozgar)",
  "शासकीय योजनाओं से अभिसरण (Convergence): मनरेगा (VBG-RAM-G), स्वास्थ्य, पोषण, पेंशन, पीएम आवास आदि से वंचित परिवारों को जोड़ना": "Government Scheme Convergence: Link excluded households with MGNREGA (VBG-RAM-G), health, nutrition, pension, PM Awas, etc.",
  "शेयर पूंजी रसीद/पंजी": "Share Capital Receipt / Register",
  "संकुल क्षेत्र में जेंडर-आधारित उद्यम / कार्यस्थल सुरक्षा एवं महिला श्रम सहभागिता बढ़ावा": "Promoting gender-based enterprises, workplace safety, and female labor participation in the cluster",
  "संकुल स्तरीय जेंडर फोरम (Gender Forum) की मासिक बैठक एवं जेंडर बिंदु सखी प्रशिक्षण": "Monthly meeting of Cluster-Level Gender Forum and training of Gender Point Sakhis",
  "संकुल/VO में चिन्हित जेंडर हिंसा/प्रताड़ना प्रकरणों की पहचान एवं पंजीकरण (Case Registry)": "Identification and registration (Case Registry) of gender violence/harassment cases in cluster/VO",
  "संतुलित पशु आहार, मिनरल मिक्सचर, चारा वृक्षारोपण व अजोला उत्पादन प्रोत्साहन": "Promotion of balanced cattle feed, mineral mixture, fodder plantation, and Azolla cultivation",
  "संस्थागत विकास एवं बैठकें: संकुल अंतर्गत निर्धारित कुल ग्राम संगठनों (VOs) की नियमित मासिक बैठकों का आयोजन एवं समीक्षा ई सी के माध्यम से सुनिश्चित कराना": "Institutional Development & Meetings: Ensure regular monthly meetings of all Village Organizations (VOs) under CLF and review via EC",
  "सक्रिय CHC / ASC केंद्र": "Active CHC / ASC Centers",
  "सक्रिय VO SAC की संख्या": "Number of Active VO SACs",
  "सक्रिय पोषण वाटिका (कुल संख्या)": "Active Nutri-Gardens (Total Count)",
  "सक्रिय महिला (Active Women - AW) मासिक प्रतिवेदन एवं VO समीक्षा": "Active Women (AW) Monthly Progress Report & VO Review",
  "सक्रिय वर्मी/जैविक इकाई": "Active Vermi / Organic Units",
  "सखी केंद्र / पुलिस रेफरल प्रकरण": "Cases Referred to Sakhi Center / Police",
  "सत्यापन टीप": "Verification Note",
  "सदस्य भुगतान वाउचर": "Member Payment Voucher",
  "सदस्य सूची": "Member List",
  "समस्त SHG की साप्ताहिक/मासिक बैठक में दस्तक/PLA मॉड्यूल पर स्वास्थ्य-पोषण चर्चा": "Health & nutrition discussions using Dastak/PLA modules in weekly/monthly meetings of all SHGs",
  "समस्त पात्र SHG को ग्राम संगठन (VO) की सदस्यता दिलाना व शेयर पूंजी जमा कराना": "Enrolling all eligible SHGs into Village Organization (VO) membership and depositing share capital",
  "समस्त सक्रिय SHG की पंचसूत्र पुस्तिका व रोकड़ बही (Cashbook) अद्यतन": "Updation of Panchsutra booklet and cashbook for all active SHGs",
  "समाधान सहमति पत्र": "Resolution Consent Letter",
  "समुदाय स्तर पर निवारित प्रकरण": "Cases Resolved at Community Level",
  "समूह गठन प्रस्ताव": "SHG Formation Resolution",
  "समूह पदाधिकारियों (अध्यक्ष/सचिव/कोषाध्यक्ष) का क्षमतावर्धन व नेतृत्व बदलाव": "Capacity building and leadership rotation of SHG office bearers (President/Secretary/Treasurer)",
  "साइबर धोखाधड़ी (OTP/फर्जी कॉल) से बचाव जागरूकता एवं निष्क्रिय बैंक खातों का पुनः सक्रियण (KYC)": "Cyber fraud (OTP/scam call) awareness and reactivation (KYC) of dormant bank accounts",
  "सामाजिक समावेशन सूची": "Social Inclusion List",
  "सामान्य श्रेणी में आए बच्चे (माह में)": "Children Normalized in Month",
  "सामान्य सुविधा केंद्र (CFC / Collection Center) या प्रसंस्करण मशीनरी का नियमित संचालन": "Regular operation of Common Facility Center (CFC / Collection Center) or processing machinery",
  "सामुदायिक उद्यम निधि (CEF) / CIF के माध्यम से स्वीकृत व्यवसाय योजना पर ऋण वितरण": "Loan disbursement against approved business plans via Community Enterprise Fund (CEF) / CIF",
  "सामुदायिक उद्यम निधि (CEF) / CIF स्वीकृति एवं बैंक ऋण (Mudra / CCL) वितरण में समन्वय": "Coordination for CEF / CIF sanction and bank loan (Mudra / CCL) disbursement",
  "सामुदायिक कैडर प्रबंधन: आरबीके, एफएलसीआरपी, उद्योग सखी, बैंक सखी आदि के कार्यों का पाक्षिक/मासिक मूल्यांकन व मानदेय प्रस्ताव कराना": "Community Cadre Management: Fortnightly/monthly performance appraisal and honorarium proposal for RBK, FLCRP, Udyog Sakhi, Bank Sakhi, etc.",
  "सामुदायिक निवेश निधि (CIF) एवं चक्रीय निधि (RF) वितरण: अनुमोदित एमसीपी (MCP) अनुसार पूंजी प्रदाय सुनिश्चित कराना": "CIF & Revolving Fund (RF) Disbursement: Ensure capital disbursement as per approved Micro Credit Plan (MCP)",
  "सामुदायिक स्तर (VO SAC / जेंडर फोरम) पर परामर्श द्वारा निवारित प्रकरणों की संख्या": "Number of cases resolved through counseling at community level (VO SAC / Gender Forum)",
  "सामूहिक क्रय बिल/पंजी": "Collective Purchase Bill / Register",
  "सीएलएफ कार्यकारिणी समिति (EC) बैठक का नियमित एवं कोरम (1/3) सहित आयोजन (SOP अनुसार) सुनिश्चित कराना": "Conduct regular CLF Executive Committee (EC) meetings with mandatory 1/3 quorum as per SOP",
  "सीएलएफ रिकॉर्ड सुरक्षा: आवक-जावक, स्थायी संपत्ति, स्टॉक, बिल-वाउचर व बैंक रिकंसिलिएशन अद्यतन संधारण कराना": "CLF Record Maintenance: Maintain inward/outward registers, fixed assets, stock, vouchers, and bank reconciliation",
  "सीतापुर (Sitapur)": "Sitapur",
  "सूकरपालन (Piggery) गतिविधि में कितने नए लोग / परिवार जोड़े गए एवं इकाई विस्तार": "Piggery Activity: Number of new persons/households added to piggery and unit expansion",
  "सूकरपालन लाभार्थी पंजी": "Piggery Beneficiary Register",
  "सेवा रजिस्टर व रसीद": "Service Register & Receipt",
  "स्व-सहायता समूहों की 05 सूत्र अनुपालन निगरानी एवं 'ए' ग्रेडिंग में उन्नयन (कम से कम 80% 'ए' ग्रेड) सुनिश्चित कराना": "Monitor 5-point Panchsutra compliance of SHGs and upgrade to 'A' grade (minimum 80% 'A' grade)",
  "स्वदेशी/उन्नत बीज संरक्षण (Seed Bank) व सामुदायिक नर्सरी प्रबंधन में सहयोग": "Support for indigenous/improved seed conservation (Seed Bank) and community nursery management",
  "स्वीकृत CCL खातों से प्रथम निकासी (Disbursement) एवं कार्यशील पूंजी उपयोग सुनिश्चित करना": "Ensure first disbursement from sanctioned CCL accounts and working capital utilization",
  "स्वीकृति पत्र / CLF पंजी": "Sanction Letter / CLF Register",
  "स्वीकृति पत्र / पोर्टल": "Sanction Letter / Portal"
};

function getBlockDisplayLabel_(blockVal, lang = "en") {
  const entry = BLOCK_LABELS[blockVal];
  if (entry) return entry[lang === "hi" ? "hi" : "en"] || blockVal;
  return blockVal || "";
}

function translateSchemaString_(str, lang = "en") {
  const s = String(str || "").trim();
  if (!s) return "";
  if (lang === "hi") {
    return s
      .replace(/\s*\(Resource Bookkeeper - RBK\)/g, "")
      .replace(/\s*\(Non-Farm Cadre\)/g, "")
      .replace(/\s*\(Non-Farm\)/g, "")
      .replace(/\s*\(Producer Group Cadre\)/g, "")
      .replace(/\s*\(Krishi Sakhi - Agro-Ecological\)/g, "")
      .replace(/\s*\(Gender Block Resource Person\)/g, "")
      .replace(/\s*\(Active Women - AW\)/g, "")
      .replace(/\s*\(PRP\)/g, "")
      .replace(/\s*\(Pashu Sakhi\)/g, "")
      .replace(/\s*\(MED-CRP\)/g, "");
  }
  return HI_TO_EN_DICTIONARY[s] || s;
}
